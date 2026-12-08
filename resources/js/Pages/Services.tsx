import { Head, router } from '@inertiajs/react';
import { FormEvent, useRef, useState } from 'react';
import AdminLayout, { BackButton } from '../Components/AdminLayout';
import ConfirmModal from '../Components/ConfirmModal';
import Thumb from '../Components/Thumb';
import { useAdmin } from '../auth';
import { Service } from '../data';
import { compressImage } from '../image';

const blank: Service = { id: 0, name: '', description: '', price: 'Price upon inquiry', active: true, image: null };

export default function Services({ items }: { items: Service[] }) {
    const admin = useAdmin();
    const canEdit = !!admin?.canEdit;
    const [form, setForm] = useState<Service | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const [del, setDel] = useState<Service | null>(null);
    const formRef = useRef<HTMLDivElement>(null);

    const isNew = form !== null && form.id === 0;

    const closeForm = () => {
        setForm(null);
        setFile(null);
        setPreview(null);
        setErrors({});
    };

    const openForm = (service: Service) => {
        setForm(service);
        setFile(null);
        setPreview(null);
        setErrors({});
        // On narrower screens the form sits below the table, so scroll to it.
        setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    };

    const pickFile = async (f: File | undefined) => {
        if (!f) return;
        try {
            const small = await compressImage(f);
            setFile(small);
            setPreview(URL.createObjectURL(small));
            setErrors((e) => ({ ...e, image: '' }));
        } catch {
            setErrors((e) => ({ ...e, image: 'Could not read that image.' }));
        }
    };

    const save = (e: FormEvent) => {
        e.preventDefault();
        if (!form || !canEdit) return;
        if (!form.name.trim()) {
            setErrors({ name: 'Service name is required.' });
            return;
        }
        setSaving(true);
        router.post(
            isNew ? '/services' : `/services/${form.id}`,
            {
                name: form.name,
                description: form.description,
                price: form.price,
                active: form.active ? 1 : 0,
                ...(file ? { image: file } : {}),
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => closeForm(),
                onError: (errs) => setErrors(errs),
                onFinish: () => setSaving(false),
            },
        );
    };

    const confirmDelete = () => {
        if (!del) return;
        router.delete(`/services/${del.id}`, { preserveScroll: true });
        if (form && form.id === del.id) closeForm();
        setDel(null);
    };

    return (
        <AdminLayout>
            <Head title="Services" />
            <div style={{ marginBottom: 16 }}><BackButton /></div>
            <div className="page-head">
                <div>
                    <h1>Services</h1>
                    <p>Manage the services shown on the customer website.</p>
                </div>
                {canEdit && <button className="btn" onClick={() => openForm({ ...blank })}>Add Service</button>}
            </div>

            <div className="split">
                <div className="card table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Service</th>
                                <th>Description</th>
                                <th>Price</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((s) => (
                                <tr key={s.id}>
                                    <td className="strong">{s.name}</td>
                                    <td className="wrap">{s.description}</td>
                                    <td>{s.price}</td>
                                    <td>
                                        <span className={`badge ${s.active ? 'b-active' : 'b-inactive'}`}>
                                            {s.active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td>
                                        {canEdit ? (
                                            <div className="actions">
                                                <button className="btn btn-outline btn-sm" onClick={() => openForm({ ...s })}>Edit</button>
                                                <button className="btn btn-danger btn-sm" onClick={() => setDel(s)}>Delete</button>
                                            </div>
                                        ) : (
                                            <span className="muted">View only</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {items.length === 0 && <div className="empty">No services yet.</div>}
                </div>

                <div className="card pad" ref={formRef}>
                    {!form ? (
                        <>
                            <h2>Edit Service</h2>
                            <p className="muted" style={{ marginTop: 8 }}>
                                {canEdit ? (
                                    <>Click <strong>Edit</strong> on a service, or press <strong>Add Service</strong>.</>
                                ) : (
                                    <>This is a view-only account, so services cannot be changed.</>
                                )}
                            </p>
                        </>
                    ) : (
                        <form onSubmit={save} noValidate>
                            <h2 style={{ marginBottom: 16 }}>{isNew ? 'Add Service' : 'Edit Service'}</h2>
                            <div className="field">
                                <label>Service name</label>
                                <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                                {errors.name && <span className="error">{errors.name}</span>}
                            </div>
                            <div className="field">
                                <label>Description</label>
                                <textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                                {errors.description && <span className="error">{errors.description}</span>}
                            </div>
                            <div className="field">
                                <label>Price label</label>
                                <input className="input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                                {errors.price && <span className="error">{errors.price}</span>}
                            </div>
                            <div className="field">
                                <label>Image</label>
                                <Thumb src={preview ?? form.image} label={form.name} />
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={(e) => pickFile(e.target.files?.[0])}
                                />
                                {errors.image && <span className="error">{errors.image}</span>}
                            </div>
                            <label className="check">
                                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                                Active (shown on the customer website)
                            </label>
                            <div className="actions">
                                <button type="submit" className="btn" disabled={saving}>Save Changes</button>
                                <button type="button" className="btn btn-outline" onClick={closeForm}>Cancel</button>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            <ConfirmModal open={!!del} title="Delete service?" confirmText="Delete" danger onConfirm={confirmDelete} onCancel={() => setDel(null)}>
                <p>Delete <strong>{del?.name}</strong>? This cannot be undone.</p>
            </ConfirmModal>
        </AdminLayout>
    );
}