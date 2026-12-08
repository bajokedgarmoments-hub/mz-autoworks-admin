import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { useAdmin } from '../auth';
import { Appointment, Status } from '../data';
import ConfirmModal from './ConfirmModal';
import StatusBadge from './StatusBadge';

type Props = {
    items: Appointment[];
};

export default function AppointmentsTable({ items }: Props) {
    const admin = useAdmin();
    const canEdit = !!admin?.canEdit;
    const [q, setQ] = useState('');
    const [status, setStatus] = useState('All');
    const [ask, setAsk] = useState<{ kind: 'delete' | 'cancel'; id: number } | null>(null);

    const change = (id: number, s: Status) =>
        router.patch(
            `/appointments/${id}`,
            { status: s },
            {
                preserveScroll: true,
                onError: (errors) => window.alert(String(Object.values(errors)[0] ?? 'Could not update the appointment.')),
            },
        );

    const shown = items.filter(
        (a) =>
            (status === 'All' || a.status === status) &&
            `${a.customer} ${a.vehicle}`.toLowerCase().includes(q.toLowerCase()),
    );

    const confirmAsk = () => {
        if (!ask) return;
        if (ask.kind === 'delete') router.delete(`/appointments/${ask.id}`, { preserveScroll: true });
        else change(ask.id, 'Cancelled');
        setAsk(null);
    };

    return (
        <>
            <div className="toolbar">
                <input className="input" placeholder="Search by customer or vehicle" value={q} onChange={(e) => setQ(e.target.value)} />
                <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="All">All statuses</option>
                    <option>Pending</option>
                    <option>Confirmed</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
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
                                <td>
                                    <div className="actions">
                                        <Link href={`/appointments/${a.id}`} className="btn btn-outline btn-sm">View</Link>
                                        {canEdit && a.status === 'Pending' && (
                                            <button className="btn btn-sm" onClick={() => change(a.id, 'Confirmed')}>Confirm</button>
                                        )}
                                        {canEdit && a.status === 'Confirmed' && (
                                            <button className="btn btn-sm" onClick={() => change(a.id, 'Completed')}>Complete</button>
                                        )}
                                        {canEdit && (a.status === 'Pending' || a.status === 'Confirmed') && (
                                            <button className="btn btn-outline btn-sm" onClick={() => setAsk({ kind: 'cancel', id: a.id })}>Cancel</button>
                                        )}
                                        {canEdit && (
                                            <button className="btn btn-danger btn-sm" onClick={() => setAsk({ kind: 'delete', id: a.id })}>Delete</button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {shown.length === 0 && <div className="empty">No appointments found.</div>}
            </div>

            <ConfirmModal
                open={!!ask}
                title={ask?.kind === 'delete' ? 'Delete appointment?' : 'Cancel appointment?'}
                confirmText={ask?.kind === 'delete' ? 'Delete' : 'Cancel appointment'}
                cancelText="Keep"
                danger
                onConfirm={confirmAsk}
                onCancel={() => setAsk(null)}
            >
                <p>
                    {ask?.kind === 'delete'
                        ? 'This will permanently remove the appointment. This cannot be undone.'
                        : 'This will mark the appointment as cancelled and notify the customer.'}
                </p>
            </ConfirmModal>
        </>
    );
}