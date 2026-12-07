import { useState } from 'react';
import { useSelector } from 'react-redux';
import AdminLabBooking from '../../components/AdminLabBooking';
import BookingList from '../../components/BookingList';
import { PageTitle } from '../../components/ui';

export default function LabBookings() {
  const isAdmin = useSelector((s) => s.auth.user.role === 'ADMIN');
  const [version, setVersion] = useState(0);

  return (
    <>
      <PageTitle title="Lab Tests" subtitle="Booked → Sample Collected → Report Ready" />
      {isAdmin && <AdminLabBooking onBooked={() => setVersion((v) => v + 1)} />}
      <BookingList key={version} />
    </>
  );
}
