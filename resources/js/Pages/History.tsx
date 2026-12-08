import { Head, Link } from '@inertiajs/react';
import { Download } from 'lucide-react';
import { useState } from 'react';
import AdminLayout, { BackButton } from '../Components/AdminLayout';
import StatusBadge from '../Components/StatusBadge';
import { Appointment } from '../data';

export default function History({ items }: { items: Appointment[] }) {
    const [q, setQ] = useState('');
    const [status, setStatus] = useState('All');
    const [service, setService] = useState('All');

    const services = Array.from(new Set(items.map((a) => a.service))).sort();

    const shown = items.filter(
        (a) =>
            (status === 'All' || a.status === status) &&
            (service === 'All' || a.service === service) &&
            `${a.customer} ${a.vehicle} ${a.contact}`.toLowerCase().includes(q.toLowerCase()),
    );

    const completed = shown.filter((a) => a.status === 'Completed').length;
    const cancelled = shown.filter((a) => a.status === 'Cancelled').length;
    const paid = shown.filter((a) => a.paid).length;

    const exportCsv = () => {
        const rows = [
            ['Customer', 'Contact', 'Vehicle', 'Service', 'Date', 'Time', 'Status', 'Payment'],
            ...shown.map((a) => [a.customer, a.contact, `${a.vehicle} (${a.vehicleType})`, a.service, a.date, a.time, a.status, a.paid ? 'Paid in person' : '']),
        ];
        const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'mz-autoworks-history.csv';
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <AdminLayout>
            <Head title="History" />
            <div style={{ marginBottom: 16 }}><BackButton /></div>

            <div className="page-head">
                <div>
                    <h1>History</h1>
                    <p>Records of finished services and cancelled bookings.</p>
                </div>
                <button className="btn btn-outline" onClick={exportCsv} disabled={shown.length === 0}>
                    <Download size={16} /> Export CSV
                </button>
            </div>

            <div className="summary">
                <div className="card"><strong>{completed}</strong><span>Completed</span></div>
                <div className="card"><strong>{paid}</strong><span>Paid in person</span></div>
                <div className="card"><strong>{cancelled}</strong><span>Cancelled</span></div>
            </div>

            <div className="toolbar">
                <input className="input" placeholder="Search by customer, vehicle or number" value={q} onChange={(e) => setQ(e.target.value)} />
                <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="All">All statuses</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                </select>
                <select className="select" value={service} onChange={(e) => setService(e.target.value)}>
                    <option value="All">All services</option>
                    {services.map((s) => <option key={s}>{s}</option>)}
                </select>
            </div>

            <div className="card table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Customer</th>
                            <th>Vehicle</th>
                            <th>Service</th>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Status</th>
                            <th>Payment</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((a) => (
                            <tr key={a.id}>
                                <td className="strong">{a.customer}</td>
                                <td>{a.vehicle}</td>
                                <td>{a.service}</td>
                                <td>{a.date}</td>
                                <td>{a.time}</td>
                                <td><StatusBadge status={a.status} /></td>
                                <td>{a.paid ? <span className="paid-tag">Paid in person</span> : <span className="muted">—</span>}</td>
                                <td>
                                    <Link href={`/appointments/${a.id}`} className="btn btn-outline btn-sm">View</Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {shown.length === 0 && <div className="empty">No history found.</div>}
            </div>
        </AdminLayout>
    );
}