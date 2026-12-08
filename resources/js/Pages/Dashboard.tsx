import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../Components/AdminLayout';
import AppointmentsTable from '../Components/AppointmentsTable';
import StatusBadge from '../Components/StatusBadge';
import { Appointment, todayIso } from '../data';

type Stats = {
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
    today: number;
};

export default function Dashboard({ items, stats }: { items: Appointment[]; stats: Stats }) {
    const iso = todayIso();
    const todays = items.filter((a) => a.dateIso === iso && (a.status === 'Pending' || a.status === 'Confirmed'));

    return (
        <AdminLayout>
            <Head title="Dashboard" />
            <div className="page-head">
                <div>
                    <h1>Dashboard</h1>
                    <p>Overview of customer booking requests.</p>
                </div>
            </div>

            <div className="stats">
                <div className="card stat"><span>Total Appointments</span><strong>{stats.total}</strong></div>
                <div className="card stat"><span>Pending</span><strong>{stats.pending}</strong></div>
                <div className="card stat"><span>Confirmed</span><strong>{stats.confirmed}</strong></div>
                <div className="card stat"><span>Completed</span><strong>{stats.completed}</strong></div>
                <div className="card stat"><span>Cancelled</span><strong>{stats.cancelled}</strong></div>
                <div className="card stat"><span>Scheduled today</span><strong>{stats.today}</strong></div>
            </div>

            <h2 className="today-title">Today's schedule</h2>
            {todays.length === 0 ? (
                <div className="card empty" style={{ marginBottom: 22 }}>No pending or confirmed bookings for today.</div>
            ) : (
                <div className="today-list">
                    {todays.map((a) => (
                        <Link key={a.id} href={`/appointments/${a.id}`} className="card today-card">
                            <strong>{a.time} · {a.customer}</strong>
                            <span>{a.service}</span>
                            <span>{a.vehicle} ({a.vehicleType})</span>
                            <StatusBadge status={a.status} />
                        </Link>
                    ))}
                </div>
            )}

            <AppointmentsTable items={items} />
        </AdminLayout>
    );
}