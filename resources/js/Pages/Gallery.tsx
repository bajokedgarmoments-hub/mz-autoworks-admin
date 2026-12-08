import { Head, router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import AdminLayout, { BackButton } from '../Components/AdminLayout';
import ConfirmModal from '../Components/ConfirmModal';
import Thumb from '../Components/Thumb';
import { useAdmin } from '../auth';
import { categories, Photo } from '../data';
import { compressImage } from '../image';

export default function Gallery({ items }: { items: Photo[] }) {
    const admin = useAdmin();
    const canEdit = !!admin?.canEdit;
    const [q, setQ] = useState('');
    const [cat, setCat] = useState('All');
    const [form, setForm] = useState<Photo | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const [del, setDel] = useState<Photo | null>(null);

    const shown = items.filter(
        (p) => (cat === 'All' || p.category === cat) && p.title.toLowerCase().includes(q.toLowerCase()),
    );

    const closeForm = () => {
        setForm(null);
        setFile(null);
        setPreview(null);
        setErrors({});
    };

    const openForm = (photo: Photo) => {
        setForm(photo);
        setFile(null);
        setPreview(null);
        setErrors({});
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
        const err: Record<string, string> = {};
        if (!form.title.trim()) err.title = 'Title is required.';
        if (form.id === 0 && !file) err.image = 'Please choose an image.';
        setErrors(err);
        if (Object.keys(err).length) return;

        setSaving(true);
        router.post(
            form.id === 0 ? '/gallery' : `/gallery/${form.id}`,
            {
                title: form.title,
                category: form.category,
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
        if (del) router.delete(`/gallery/${del.id}`, { preserveScroll: true });
        setDel(null);
    };

    return (
        <AdminLayout>
            <Head title="Gallery" />
            <div style={{ marginBottom: 16 }}><BackButton /></div>

            <div className="page-head">
                <div>
                    <h1>Gallery</h1>
                    <p>Photos shown on the customer website.</p>
                </div>
                {canEdit && (
                    <button className="btn" onClick={() => openForm({ id: 0, title: '', category: categories[0], image: null })}>
                        Upload Photo
                    </button>
                )}
            </div>

            <div className="toolbar">
                <input className="input" placeholder="Search photos" value={q} onChange={(e) => setQ(e.target.value)} />
                <select className="select" value={cat} onChange={(e) => setCat(e.target.value)}>
                    <option value="All">All categories</option>
                    {categories.map((c) => <option key={c}>{c}</option>)}
                </select>
            </div>

            <div className="gal">
                {shown.map((p) => (
                    <div className="card gal-item" key={p.id}>
                        <Thumb src={p.image} label={p.title} hint={p.category} />
                        <div className="gal-body">
                            <h3>{p.title}</h3>
                            {canEdit ? (
                                <div className="actions">
                                    <button className="btn btn-outline btn-sm" onClick={() => openForm({ ...p })}>Edit</button>
                                    <button className="btn btn-danger btn-sm" onClick={() => setDel(p)}>Delete</button>
                                </div>
                            ) : (
                                <span className="muted">View only</span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            {shown.length === 0 && <div className="card empty">No photos found.</div>}

            {form && (
                <div className="modal-backdrop" onClick={closeForm}>
                    <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save} noValidate>
                        <h3>{form.id === 0 ? 'Upload Photo' : 'Edit Photo'}</h3>
                        <div className="field" style={{ marginTop: 14 }}>
                            <label>Title</label>
                            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                            {errors.title && <span className="error">{errors.title}</span>}
                        </div>
                        <div className="field">
                            <label>Category</label>
                            <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                                {categories.map((c) => <option key={c}>{c}</option>)}
                            </select>
                            {errors.category && <span className="error">{errors.category}</span>}
                        </div>
                        <div className="field">
                            <label>Image</label>
                            <Thumb src={preview ?? form.image} label={form.title} hint={form.category} />
                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e) => pickFile(e.target.files?.[0])}
                            />
                            {errors.image && <span className="error">{errors.image}</span>}
                        </div>
                        <div className="modal-actions">
                            <button type="button" className="btn btn-outline" onClick={closeForm}>Cancel</button>
                            <button type="submit" className="btn" disabled={saving}>Save</button>
                        </div>
                    </form>
                </div>
            )}

            <ConfirmModal open={!!del} title="Delete photo?" confirmText="Delete" danger onConfirm={confirmDelete} onCancel={() => setDel(null)}>
                <p>Delete <strong>{del?.title}</strong>? This cannot be undone.</p>
            </ConfirmModal>
        </AdminLayout>
    );
}