import { Head, router } from '@inertiajs/react';
import { Bell, Building2, ChevronRight, HelpCircle, KeyRound, LogOut, Moon, ShieldCheck, Sun, UserPlus } from 'lucide-react';
import { ReactNode, useState } from 'react';
import AdminLayout, { BackButton } from '../Components/AdminLayout';
import ConfirmModal from '../Components/ConfirmModal';
import { getNotify, getTheme, setNotify, setTheme, useAdmin } from '../auth';

type ModalName = null | 'logout' | 'business' | 'password' | 'help' | 'addAdmin';
type AdminRow = { id: number; name: string; username: string; isSuper: boolean; canEdit: boolean; isSelf: boolean };
type Props = { business: Record<string, string>; admins: AdminRow[] };

function Row({
    icon,
    label,
    hint,
    onClick,
    danger = false,
}: {
    icon: ReactNode;
    label: string;
    hint?: string;
    onClick: () => void;
    danger?: boolean;
}) {
    return (
        <button className={`setting-row ${danger ? 'danger' : ''}`} onClick={onClick}>
            <span className="setting-left">
                {icon}
                <span>
                    {label}
                    {hint && <small>{hint}</small>}
                </span>
            </span>
            {!danger && <ChevronRight size={18} />}
        </button>
    );
}

export default function SettingsPage({ business, admins }: Props) {
    const user = useAdmin();
    const [light, setLight] = useState(getTheme() === 'light');
    const [notify, setNotifyState] = useState(getNotify());
    const [modal, setModal] = useState<ModalName>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [biz, setBiz] = useState({
        phone: business.phone ?? '',
        address: business.address ?? '',
        hours: business.hours ?? '',
        facebook: business.facebook ?? '',
        facebook_url: business.facebook_url ?? '',
    });
    const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
    const [newAdmin, setNewAdmin] = useState({ name: '', username: '', password: '', full: false });
    const [removing, setRemoving] = useState<AdminRow | null>(null);

    if (!user) return null;

    // Only the owner (Shop Admin) can change the shop information and manage admin accounts.
    const isOwner = user.isSuper && user.canEdit;
    const initials = user.name.slice(0, 2).toUpperCase();
    const roleLabel = user.isSuper ? 'Owner' : user.canEdit ? 'Administrator' : 'Viewer (view only)';

    const toggleTheme = () => {
        const next = !light;
        setLight(next);
        setTheme(next ? 'light' : 'dark');
    };

    const toggleNotify = () => {
        const next = !notify;
        setNotifyState(next);
        setNotify(next);
    };

    const close = () => {
        setModal(null);
        setErrors({});
    };

    const doLogout = () => {
        router.post('/logout');
    };

    const openBusiness = () => {
        setBiz({
            phone: business.phone ?? '',
            address: business.address ?? '',
            hours: business.hours ?? '',
            facebook: business.facebook ?? '',
            facebook_url: business.facebook_url ?? '',
        });
        setErrors({});
        setModal('business');
    };

    const saveBusiness = () => {
        if (!isOwner) {
            close();
            return;
        }
        router.patch('/settings/business', biz, {
            preserveScroll: true,
            onSuccess: () => close(),
            onError: (errs) => setErrors(errs),
        });
    };

    const savePassword = () => {
        const err: Record<string, string> = {};
        if (!pw.current) err.current = 'Current password is required.';
        if (pw.next.length < 8) err.next = 'New password must be at least 8 characters.';
        if (pw.confirm !== pw.next) err.confirm = 'Passwords do not match.';
        setErrors(err);
        if (Object.keys(err).length) return;

        router.patch('/settings/password', pw, {
            preserveScroll: true,
            onSuccess: () => {
                setPw({ current: '', next: '', confirm: '' });
                close();
            },
            onError: (errs) => setErrors(errs),
        });
    };

    const saveAdmin = () => {
        const err: Record<string, string> = {};
        if (!newAdmin.name.trim()) err.name = 'Name is required.';
        if (newAdmin.username.trim().length < 3) err.username = 'Username must be at least 3 characters.';
        if (newAdmin.password.length < 8) err.password = 'Password must be at least 8 characters.';
        setErrors(err);
        if (Object.keys(err).length) return;

        router.post(
            '/settings/admins',
            { name: newAdmin.name, username: newAdmin.username, password: newAdmin.password, full: newAdmin.full ? 1 : 0 },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setNewAdmin({ name: '', username: '', password: '', full: false });
                    close();
                },
                onError: (errs) => setErrors(errs),
            },
        );
    };

    const removeAdmin = () => {
        if (!removing) return;
        router.delete(`/settings/admins/${removing.id}`, { preserveScroll: true });
        setRemoving(null);
    };

    const canRemove = (a: AdminRow) => user.canEdit && !a.isSuper && (user.isSuper || a.isSelf);
    const roleOf = (a: AdminRow) => (a.isSuper ? 'Owner' : a.canEdit ? 'Admin · full access' : 'Admin · view only');

    return (
        <AdminLayout>
            <Head title="Settings" />
            <div className="settings">
                <div style={{ marginBottom: 16 }}><BackButton /></div>

                <div className="page-head">
                    <div>
                        <h1>Settings</h1>
                        <p>Manage your admin panel preferences.</p>
                    </div>
                </div>

                {user.mustChangePassword && (
                    <div className="alert">You are using a temporary password. Please change it now.</div>
                )}

                <div className="card profile-card">
                    <div className="avatar">{initials}</div>
                    <div>
                        <h3 style={{ fontSize: '1.2rem' }}>{user.name}</h3>
                        <p className="muted">{roleLabel}</p>
                    </div>
                </div>

                <p className="group-title">Appearance</p>
                <div className="card">
                    <div className="setting-row">
                        <span className="setting-left">
                            {light ? <Sun size={20} /> : <Moon size={20} />}
                            <span>
                                Light mode
                                <small>Dark theme is the default</small>
                            </span>
                        </span>
                        <button
                            className={`switch ${light ? 'on' : ''}`}
                            onClick={toggleTheme}
                            aria-label="Toggle light mode"
                            role="switch"
                            aria-checked={light}
                        />
                    </div>
                </div>

                <p className="group-title">Notifications</p>
                <div className="card">
                    <div className="setting-row">
                        <span className="setting-left">
                            <Bell size={20} />
                            <span>
                                New booking alerts
                                <small>Sound, vibration and a pop-up when a customer sends a request</small>
                            </span>
                        </span>
                        <button
                            className={`switch ${notify ? 'on' : ''}`}
                            onClick={toggleNotify}
                            aria-label="Toggle notifications"
                            role="switch"
                            aria-checked={notify}
                        />
                    </div>
                </div>

                <p className="group-title">Business</p>
                <div className="card">
                    <Row
                        icon={<Building2 size={20} />}
                        label="Business information"
                        hint={isOwner ? 'Address, hours, contact number (owner only)' : 'View only. The owner can edit this.'}
                        onClick={openBusiness}
                    />
                    <Row icon={<KeyRound size={20} />} label="Change password" onClick={() => { setErrors({}); setModal('password'); }} />
                </div>

                <p className="group-title">Admin accounts</p>
                <div className="card">
                    {admins.map((a) => (
                        <div className="setting-row" key={a.id}>
                            <span className="setting-left">
                                <ShieldCheck size={20} />
                                <span>
                                    {a.name}{a.isSelf ? ' (you)' : ''}
                                    <small>{a.username} · {roleOf(a)}</small>
                                </span>
                            </span>
                            {canRemove(a) && (
                                <button className="btn btn-danger btn-sm" onClick={() => setRemoving(a)}>Remove</button>
                            )}
                        </div>
                    ))}
                    {isOwner && (
                        <Row
                            icon={<UserPlus size={20} />}
                            label="Add admin"
                            hint="Create a view-only admin for testing, or a full-access admin"
                            onClick={() => { setErrors({}); setModal('addAdmin'); }}
                        />
                    )}
                </div>

                <p className="group-title">Support</p>
                <div className="card">
                    <Row icon={<HelpCircle size={20} />} label="Help" onClick={() => setModal('help')} />
                </div>

                <p className="group-title">Session</p>
                <div className="card">
                    <Row icon={<LogOut size={20} />} label="Log out" onClick={() => setModal('logout')} danger />
                </div>

                <p className="version">MZ Autoworks Admin v1.1.0</p>
            </div>

            <ConfirmModal open={modal === 'logout'} title="Log out?" confirmText="Log out" danger onConfirm={doLogout} onCancel={close}>
                <p>Are you sure you want to log out of the admin panel?</p>
            </ConfirmModal>

            <ConfirmModal
                open={modal === 'business'}
                title="Business information"
                confirmText={isOwner ? 'Save' : 'OK'}
                onConfirm={saveBusiness}
                onCancel={close}
            >
                <div style={{ marginTop: 10 }}>
                    <div className="field">
                        <label>Contact number</label>
                        <input className="input" disabled={!isOwner} value={biz.phone} onChange={(e) => setBiz({ ...biz, phone: e.target.value })} />
                        {errors.phone && <span className="error">{errors.phone}</span>}
                    </div>
                    <div className="field">
                        <label>Address</label>
                        <input className="input" disabled={!isOwner} value={biz.address} onChange={(e) => setBiz({ ...biz, address: e.target.value })} />
                        {errors.address && <span className="error">{errors.address}</span>}
                    </div>
                    <div className="field">
                        <label>Business hours</label>
                        <input className="input" disabled={!isOwner} value={biz.hours} onChange={(e) => setBiz({ ...biz, hours: e.target.value })} />
                        {errors.hours && <span className="error">{errors.hours}</span>}
                    </div>
                    <div className="field">
                        <label>Facebook page name</label>
                        <input className="input" disabled={!isOwner} value={biz.facebook} onChange={(e) => setBiz({ ...biz, facebook: e.target.value })} />
                        {errors.facebook && <span className="error">{errors.facebook}</span>}
                    </div>
                    <div className="field">
                        <label>Facebook page link</label>
                        <input className="input" disabled={!isOwner} placeholder="https://www.facebook.com/yourpage" value={biz.facebook_url} onChange={(e) => setBiz({ ...biz, facebook_url: e.target.value })} />
                        {errors.facebook_url && <span className="error">{errors.facebook_url}</span>}
                    </div>
                </div>
            </ConfirmModal>

            <ConfirmModal open={modal === 'password'} title="Change password" confirmText="Update" onConfirm={savePassword} onCancel={close}>
                <div style={{ marginTop: 10 }}>
                    <div className="field">
                        <label>Current password</label>
                        <input className="input" type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
                        {errors.current && <span className="error">{errors.current}</span>}
                    </div>
                    <div className="field">
                        <label>New password</label>
                        <input className="input" type="password" placeholder="At least 8 characters" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
                        {errors.next && <span className="error">{errors.next}</span>}
                    </div>
                    <div className="field">
                        <label>Confirm new password</label>
                        <input className="input" type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
                        {errors.confirm && <span className="error">{errors.confirm}</span>}
                    </div>
                </div>
            </ConfirmModal>

            <ConfirmModal open={modal === 'addAdmin'} title="Add admin" confirmText="Create" onConfirm={saveAdmin} onCancel={close}>
                <div style={{ marginTop: 10 }}>
                    <div className="field">
                        <label>Name</label>
                        <input className="input" value={newAdmin.name} onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })} />
                        {errors.name && <span className="error">{errors.name}</span>}
                    </div>
                    <div className="field">
                        <label>Username</label>
                        <input className="input" value={newAdmin.username} onChange={(e) => setNewAdmin({ ...newAdmin, username: e.target.value })} />
                        {errors.username && <span className="error">{errors.username}</span>}
                    </div>
                    <div className="field">
                        <label>Password</label>
                        <input className="input" type="password" placeholder="At least 8 characters" value={newAdmin.password} onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })} />
                        {errors.password && <span className="error">{errors.password}</span>}
                    </div>
                    <label className="check">
                        <input type="checkbox" checked={newAdmin.full} onChange={(e) => setNewAdmin({ ...newAdmin, full: e.target.checked })} />
                        Full access (can edit and delete)
                    </label>
                    <p className="muted" style={{ fontSize: '0.85rem' }}>
                        Leave this unticked to create a view-only account. View-only admins can look at everything but cannot add, edit or delete.
                    </p>
                </div>
            </ConfirmModal>

            <ConfirmModal open={!!removing} title="Remove admin?" confirmText="Remove" danger onConfirm={removeAdmin} onCancel={() => setRemoving(null)}>
                <p>
                    Remove <strong>{removing?.name}</strong>?{' '}
                    {removing?.isSelf ? 'You will be logged out right away.' : 'They will no longer be able to log in.'}
                </p>
            </ConfirmModal>

            <ConfirmModal open={modal === 'help'} title="Help" confirmText="OK" cancelText="Close" onConfirm={close} onCancel={close}>
                <p>For technical support, contact your developer or system administrator.</p>
            </ConfirmModal>
        </AdminLayout>
    );
}