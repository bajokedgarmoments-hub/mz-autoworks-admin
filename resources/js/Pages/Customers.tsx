import { Head } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout, { BackButton } from '../Components/AdminLayout';
import { CustomerRow } from '../data';

export default function Customers({ items }: { items: CustomerRow[] }) {
    const [q, setQ] = useState('');

    const shown = items.filter((c) => `${c.name} ${c.contact} ${c.email}`.toLowerCase().includes(q.toLowerCase()));

    return (
        <AdminLayout>
            <Head title="Customers" />
            <div style={{ marginBottom: 16 }}><BackButton /></div>

            <div className="page-head">
                <div>
                    <h1>Customers</h1>
                    <p>Registered customers and how many services they booked.</p>
                </div>
            </div>

            <div className="summary">
                <div className="card"><strong>{items.length}</strong><span>Registered customers</span></div>
            </div>

            <div className="toolbar">
                <input className="input" placeholder="Search by name, number or email" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>

            <div className="card table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Customer</th>
                            <th>Contact</th>
                            <th>Email</th>
                            <th>Bookings</th>
                            <th>Services done</th>
                            <th>Last booking</th>
                            <th>Joined</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((c) => (
                            <tr key={c.id}>
                                <td className="strong">{c.name}</td>
                                <td>{c.contact}</td>
                                <td>{c.email || '—'}</td>
                                <td>{c.bookings}</td>
                                <td>{c.completed}</td>
                                <td>{c.last}</td>
                                <td>{c.joined}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {shown.length === 0 && <div className="empty">No customers found.</div>}
            </div>
        </AdminLayout>
    );
}