import { Link } from 'react-router-dom';
import { ArcElement, BarElement, CategoryScale, Chart, Legend, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import useFetch from '../../hooks/useFetch';
import StockAlerts from '../../components/StockAlerts';
import { Badge, Empty, PageTitle, StatCard, State, Table } from '../../components/ui';
import { date, money, time } from '../../utils/format';

Chart.register(ArcElement, BarElement, CategoryScale, Legend, LinearScale, LineElement, PointElement, Tooltip);

const COLORS = ['#14b8a6', '#3b82f6', '#f59e0b', '#a855f7', '#ef4444', '#10b981', '#64748b'];
const weekday = (value) => new Date(`${value}T00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
const options = { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } };

const ChartCard = ({ title, children }) => (
  <div className="card min-w-0">
    <p className="mb-2 font-bold">{title}</p>
    <div className="relative h-60">{children}</div>
  </div>
);

export default function Dashboard() {
  const { data, loading, error, reload } = useFetch('/dashboard/admin');

  return (
    <>
      <PageTitle title="Admin Overview" subtitle="Hospital performance at a glance">
        <button className="btn btn-outline" onClick={reload}>Refresh</button>
      </PageTitle>
      <State loading={loading} error={error} reload={reload}>
        {data && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard label="Total Patients" value={data.totalPatients} />
              <StatCard label="Doctors" value={data.totalDoctors} hint={`${data.departments} departments`} />
              <StatCard label="Appointments" value={data.totalAppointments} hint={`today: ${data.todayAppointments}`} />
              <StatCard label="Revenue" value={money(data.revenueThisMonth)} hint="this month" />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <ChartCard title="Appointments — Last 7 Days">
                <Bar options={options} data={{
                  labels: data.appointmentsByDay.map((d) => weekday(d.date)),
                  datasets: [{ label: 'Appointments', data: data.appointmentsByDay.map((d) => d.count), backgroundColor: COLORS[0], borderRadius: 6 }],
                }} />
              </ChartCard>
              <ChartCard title="Patients by Department">
                {data.patientsByDepartment.length ? (
                  <Doughnut options={{ maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { boxWidth: 12 } } } }} data={{
                    labels: data.patientsByDepartment.map((d) => d.department),
                    datasets: [{ data: data.patientsByDepartment.map((d) => d.count), backgroundColor: COLORS }],
                  }} />
                ) : (
                  <Empty>No data yet</Empty>
                )}
              </ChartCard>
              <ChartCard title="Revenue Trend — Last 7 Days (₹)">
                <Line options={options} data={{
                  labels: data.revenueByDay.map((d) => weekday(d.date)),
                  datasets: [{ label: 'Revenue', data: data.revenueByDay.map((d) => d.amount), borderColor: COLORS[0], backgroundColor: COLORS[0], tension: 0.3 }],
                }} />
              </ChartCard>
              <div className="card">
                <p className="mb-2 font-bold">Recent Registrations</p>
                {data.recentRegistrations.map((u) => (
                  <div key={u.id} className="flex justify-between border-b border-slate-100 py-2 text-sm">
                    <span>{u.name} <span className="text-xs text-slate-400">{u.role}</span></span>
                    <span className="text-slate-500">{date(u.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between">
              <h2 className="font-bold">Latest Appointments</h2>
              <Link className="link text-sm" to="/appointments">View all →</Link>
            </div>
            <Table head={['Patient', 'Doctor', 'Date', 'Time', 'Status']}>
              {data.latestAppointments.map((a) => (
                <tr key={a.id}>
                  <td>{a.patient.user.name}</td>
                  <td>{a.doctor.user.name}</td>
                  <td>{date(a.appointmentDate)}</td>
                  <td>{time(a.slotTime)}</td>
                  <td><Badge value={a.status} /></td>
                </tr>
              ))}
            </Table>

            <h2 className="font-bold">Low-stock & expired medicines</h2>
            <StockAlerts lowStock={data.lowStock} expired={data.expired} />
          </div>
        )}
      </State>
    </>
  );
}
