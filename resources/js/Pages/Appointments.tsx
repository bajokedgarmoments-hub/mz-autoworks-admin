import { Head } from '@inertiajs/react';
import AdminLayout, { BackButton } from '../Components/AdminLayout';
import AppointmentsTable from '../Components/AppointmentsTable';
import { Appointment } from '../data';

export default function Appointments({ items }: { items: Appointment[] }) {
    return (
        <AdminLayout>
            <Head title="Appointments" />
            <div style={{ marginBottom: 16 }}><BackButton /></div>
            <div className="page-head">
                <div>
                    <h1>Appointments</h1>
                    <p>Review, confirm, complete, or cancel booking requests.</p>
                </div>
            </div>
            <AppointmentsTable items={items} />
        </AdminLayout>
    );
}