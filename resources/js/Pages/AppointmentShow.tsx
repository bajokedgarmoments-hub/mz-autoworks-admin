import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout, { BackButton } from '../Components/AdminLayout';
import ConfirmModal from '../Components/ConfirmModal';
import StatusBadge from '../Components/StatusBadge';
import { useAdmin } from '../auth';
import { Appointment, Status } from '../data';

export default function AppointmentShow({ appointment: a }: { appointment: Appointment | null }) {
    const admin = useAdmin();
    const canEdit = !!admin?.canEdit;
    const [ask, setAsk] = useState<'delete' | 'cancel' | 'complete' | null>(null);

    const change = (s: Status) => {
        if (!a) return;
        router.patch(
            `/appointments/${a.id}`,
            { status: s },
            {
                preserveScroll: true,
                onError: (errors) => window.alert(String(Object.values(errors)[0] ?? 'Could not update the appointment.')),
            },
        );
    };

    const confirmAsk = () => {
        if (!a) return;
        if (ask === 'delete') {
            router.delete(`/appointments/${a.id}`, { data: { toList: true } });
            return;
        }
        change(ask === 'complete' ? 'Completed' : 'Cancelled');
        setAsk(null);
    };

    const modalTitle =
        ask === 'delete' ? 'Delete appointment?' : ask === 'complete' ? 'Mark as completed?' : 'Cancel appointment?';
    const modalText =
        ask === 'delete'
            ? 'This will permanently remove the appointment.'
            : ask === 'complete'
              ? 'The service is done and the customer paid in person at the shop. The customer will be notified.'
              : 'This will mark the appointment as cancelled and notify the customer.';

    return (
        <AdminLayout>
            <Head title="Booking Details" />
            <div style={{ marginBottom: 12 }}><BackButton /></div>

            {!a ? (
                <div className="card pad">
                    <h2>Appointment not found</h2>
                    <p className="muted" style={{ margin: '8px 0 16px' }}>It may have been deleted.</p>
                    <Link href="/appointments" className="btn">Back to Appointments</Link>
                </div>
            ) : (
                <>
                    <p className="crumb">Appointments / Booking Details</p>
                    <div className="title-row">
                        <h1>Booking Details</h1>
                        <StatusBadge status={a.status} />
                    </div>
                    <p className="muted" style={{ margin: '6px 0 22px' }}>Booking request from the customer website.</p>

                    <div className="detail">
                        <div className="card pad">
                            <h2>Customer</h2>
                            <div className="kv"><small>Full name</small><div>{a.customer}</div></div>
                            <div className="kv"><small>Contact number</small><div>{a.contact}</div></div>
                            <div className="kv"><small>Email</small><div>{a.email || 'Not provided'}</div></div>
                            <h2 style={{ marginTop: 22 }}>Vehicle</h2>
                            <div className="kv"><small>Brand and model</small><div>{a.vehicle}</div></div>
                            <div className="kv"><small>Vehicle type</small><div>{a.vehicleType}</div></div>
                        </div>

                        <div className="card pad">
                            <h2>Appointment</h2>
                            <div className="kv"><small>Service</small><div>{a.service}</div></div>
                            <div className="kv"><small>Preferred date</small><div>{a.date}</div></div>
                            <div className="kv"><small>Preferred time</small><div>{a.time}</div></div>
                            <div className="kv"><small>Customer notes</small><div>{a.notes || 'None'}</div></div>
                            <div className="kv"><small>Submitted</small><div>{a.submitted}</div></div>
                            <div className="kv">
                                <small>Payment (face to face)</small>
                                <div>{a.paid ? <span className="paid-tag">Paid in person</span> : 'Not paid yet'}</div>
                            </div>
                            {canEdit ? (
                                <div className="actions">
                                    {a.status === 'Pending' && <button className="btn" onClick={() => change('Confirmed')}>Confirm</button>}
                                    {a.status === 'Confirmed' && <button className="btn" onClick={() => setAsk('complete')}>Complete</button>}
                                    {(a.status === 'Pending' || a.status === 'Confirmed') && (
                                        <button className="btn btn-outline" onClick={() => setAsk('cancel')}>Cancel Request</button>
                                    )}
                                    <button className="btn btn-danger" onClick={() => setAsk('delete')}>Delete</button>
                                </div>
                            ) : (
                                <p className="muted">View-only account: actions are turned off.</p>
                            )}
                        </div>
                    </div>

                    <Link href="/appointments" className="btn btn-outline">Back to Appointments</Link>
                </>
            )}

            <ConfirmModal
                open={!!ask}
                title={modalTitle}
                confirmText={ask === 'delete' ? 'Delete' : ask === 'complete' ? 'Complete' : 'Cancel appointment'}
                cancelText="Keep"
                danger={ask !== 'complete'}
                onConfirm={confirmAsk}
                onCancel={() => setAsk(null)}
            >
                <p>{modalText}</p>
            </ConfirmModal>
        </AdminLayout>
    );
}