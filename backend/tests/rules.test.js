// API tests for the business rules R1-R10. Run with: npm test
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const { sequelize } = require('../src/models');
const { today, addDays, dayOfWeek } = require('../src/utils/dates');

let server, base;
const tokens = {};

async function api(method, url, who, body) {
  const res = await fetch(base + url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(who && { Authorization: `Bearer ${tokens[who]}` }),
    },
    body: body && JSON.stringify(body),
  });
  const isJson = res.headers.get('content-type')?.includes('json');
  return { status: res.status, body: isJson ? await res.json() : await res.arrayBuffer() };
}

// Next date (from tomorrow) that falls on a working day (Mon-Sat) / on Sunday
const nextDate = (match) => {
  let date = addDays(today(), 1);
  while (!match(dayOfWeek(date))) date = addDays(date, 1);
  return date;
};
const workday = nextDate((d) => d !== 0);
const sunday = nextDate((d) => d === 0);

before(async () => {
  server = app.listen(0);
  base = `http://localhost:${server.address().port}/api`;
  const logins = {
    admin: ['admin@medicare.in', 'admin123'],
    rao: ['dr.rao@medicare.in', 'doctor123'],
    khan: ['dr.khan@medicare.in', 'doctor123'],
    priya: ['priya@medicare.in', 'patient123'],
    aarav: ['aarav@medicare.in', 'patient123'],
    pharma: ['pharma@medicare.in', 'pharma123'],
  };
  for (const [key, [email, password]] of Object.entries(logins)) {
    const res = await api('POST', '/auth/login', null, { email, password });
    assert.equal(res.status, 200, `login ${email}`);
    tokens[key] = res.body.token;
  }
});

after(async () => {
  server.close();
  await sequelize.close();
});

const booking = (time, date = workday, doctorId = 1) => ({ doctorId, date, time, reason: 'Test visit' });

test('401 without token, 403 with the wrong role', async () => {
  assert.equal((await api('GET', '/appointments')).status, 401);
  assert.equal((await api('GET', '/dashboard/admin', 'priya')).status, 403);
  assert.equal((await api('GET', '/admin/patients', 'rao')).status, 403);
});

test('R1: no double booking, even when two requests arrive together', async () => {
  const [a, b] = await Promise.all([
    api('POST', '/appointments', 'priya', booking('11:00')),
    api('POST', '/appointments', 'aarav', booking('11:00')),
  ]);
  assert.deepEqual([a.status, b.status].sort(), [201, 409]);
  const again = await api('POST', '/appointments', 'aarav', booking('11:00'));
  assert.equal(again.status, 409);
  assert.equal(again.body.message, 'Slot already booked');
});

test('R2: past date, weekly off and outside timings are rejected', async () => {
  for (const body of [booking('11:00', addDays(today(), -1)), booking('11:00', sunday), booking('08:00')]) {
    const res = await api('POST', '/appointments', 'priya', body);
    assert.equal(res.status, 400);
    assert.equal(res.body.message, 'Invalid date/slot');
  }
});

test('R3: completed visits are locked; same time with another doctor is blocked', async () => {
  assert.equal((await api('PATCH', '/appointments/1/cancel', 'priya')).status, 409);
  const first = await api('POST', '/appointments', 'priya', booking('13:00'));
  assert.equal(first.status, 201);
  const other = await api('POST', '/appointments', 'priya', booking('13:00', workday, 2));
  assert.equal(other.status, 409);

  // A cancelled slot becomes free again
  assert.equal((await api('PATCH', `/appointments/${first.body.id}/cancel`, 'priya')).status, 200);
  assert.equal((await api('POST', '/appointments', 'aarav', booking('13:00'))).status, 201);
});

test('R4: stock never goes negative', async () => {
  const tooMany = await api('POST', '/orders', 'priya', { items: [{ medicineId: 2, quantity: 9 }] });
  assert.equal(tooMany.status, 400);
  assert.match(tooMany.body.message, /Only 8 left/);

  const none = await api('POST', '/orders', 'priya', { items: [{ medicineId: 3, quantity: 1 }] });
  assert.equal(none.status, 400);
  assert.match(none.body.message, /out of stock/);

  // Two orders for 5 of the 8 units at once: only one can succeed
  const order = { items: [{ medicineId: 2, quantity: 5 }] };
  const results = await Promise.all([api('POST', '/orders', 'priya', order), api('POST', '/orders', 'aarav', order)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 400]);
  const stock = await api('GET', '/medicines?q=cetirizine', 'pharma');
  assert.equal(stock.body.data[0].stock, 3);
});

test('R5: a doctor can prescribe only for their own appointment', async () => {
  const items = [{ medicineId: 1, dose: '1 tab', frequency: 'Daily', duration: 3, quantity: 3 }];
  assert.equal((await api('POST', '/prescriptions', 'khan', { appointmentId: 10, items })).status, 403);
  assert.equal((await api('POST', '/prescriptions', 'rao', { appointmentId: 9999, items })).status, 404);
  assert.equal((await api('POST', '/prescriptions', 'rao', { appointmentId: 10, items })).status, 201);
  assert.equal((await api('POST', '/prescriptions', 'rao', { appointmentId: 10, items })).status, 409);
});

test('R6: users cannot read other people\'s records', async () => {
  assert.equal((await api('GET', '/appointments/3', 'priya')).status, 403);
  assert.equal((await api('GET', '/prescriptions/2', 'priya')).status, 403);
  assert.equal((await api('GET', '/appointments/3', 'rao')).status, 403);
  assert.equal((await api('PATCH', '/orders/3/status', 'priya', { status: 'CANCELLED' })).status, 403);
  const mine = await api('GET', '/appointments?limit=100', 'priya');
  assert.equal(new Set(mine.body.data.map((a) => a.patientId)).size, 1);
});

test('R7: unique email, valid phone, register is always PATIENT', async () => {
  const user = { name: 'New User', email: 'new@medicare.in', password: 'secret12', phone: '9876512345', role: 'ADMIN' };
  const created = await api('POST', '/auth/register', null, user);
  assert.equal(created.status, 201);
  assert.equal(created.body.user.role, 'PATIENT');
  assert.equal((await api('POST', '/auth/register', null, user)).status, 409);
  assert.equal((await api('POST', '/auth/register', null, { ...user, email: 'x@y.in', phone: '12345' })).status, 400);
});

test('R8: expired medicines cannot be ordered', async () => {
  const res = await api('POST', '/orders', 'priya', { items: [{ medicineId: 16, quantity: 1 }] });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /expired/);
});

test('R9: a deactivated doctor disappears and cannot be booked', async () => {
  await api('PATCH', '/admin/doctors/6/status', 'admin', { isActive: false });
  const search = await api('GET', '/doctors?q=das', 'priya');
  assert.equal(search.body.total, 0);
  assert.equal((await api('GET', '/doctors/6', 'priya')).status, 404);
  assert.equal((await api('POST', '/appointments', 'priya', booking('12:00', workday, 6))).status, 400);
  await api('PATCH', '/admin/doctors/6/status', 'admin', { isActive: true });
});

test('R10: pagination and case-insensitive partial search', async () => {
  const page = await api('GET', '/medicines?limit=5&page=2', 'priya');
  assert.equal(page.body.data.length, 5);
  assert.equal(page.body.page, 2);
  const bySymptom = await api('GET', '/doctors?q=FEVER', 'priya');
  assert.ok(bySymptom.body.data.some((d) => d.specialization === 'General Physician'));
  assert.equal((await api('GET', '/doctors?q=anan', 'priya')).body.total, 1);
});

test('Order cancel returns stock; lab status moves forward and report downloads', async () => {
  const before = (await api('GET', '/medicines?q=paracetamol', 'pharma')).body.data[0].stock;
  const order = await api('POST', '/orders', 'priya', { items: [{ medicineId: 1, quantity: 2 }] });
  await api('PATCH', `/orders/${order.body.id}/status`, 'priya', { status: 'CANCELLED' });
  assert.equal((await api('GET', '/medicines?q=paracetamol', 'pharma')).body.data[0].stock, before);

  assert.equal((await api('GET', '/labs/bookings/2/report', 'priya')).status, 400);
  assert.equal((await api('PATCH', '/labs/bookings/2/advance', 'admin')).body.status, 'REPORT_READY');
  assert.equal((await api('GET', '/labs/bookings/2/report', 'priya')).status, 200);
  assert.equal((await api('GET', '/labs/bookings/2/report', 'aarav')).status, 403);
});

test('Every list and dashboard endpoint responds', async () => {
  const calls = {
    admin: ['/dashboard/admin', '/admin/doctors?q=rao', '/admin/patients?q=priya', '/appointments?q=priya', '/prescriptions?q=rao', '/orders?q=priya', '/labs/bookings?q=cbc', '/doctors?sort=fees'],
    priya: ['/dashboard/patient', '/appointments?when=upcoming', '/appointments?when=past', '/prescriptions', '/prescriptions/1', '/orders', '/labs/tests', '/labs/bookings', '/doctors?availability=tomorrow&minFee=100', '/doctors/specializations', `/doctors/1/slots?date=${workday}`, `/doctors/1/calendar?month=${workday.slice(0, 7)}`],
    rao: ['/dashboard/doctor', '/appointments?when=today', '/prescriptions', '/labs/bookings', '/medicines'],
    pharma: ['/dashboard/pharmacist', '/orders?status=PENDING', '/medicines?filter=low'],
  };
  for (const [who, urls] of Object.entries(calls)) {
    for (const url of urls) assert.equal((await api('GET', url, who)).status, 200, `${who} ${url}`);
  }
});
