import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarCheck,
    History as HistoryIcon,
    Images,
    LayoutDashboard,
    LogOut,
    Moon,
    Settings,
    Sun,
    Users,
    Wrench,
} from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';
import { getTheme, setTheme, useAdmin, useFlash, useFlashError, usePending } from '../auth';
import { playSuccess, useLiveAlerts } from '../sound';
import ConfirmModal from './ConfirmModal';

const nav = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/appointments', label: 'Appointments', icon: CalendarCheck },
    { href: '/history', label: 'History', icon: HistoryIcon },
    { href: '/customers', label: 'Customers', icon: Users },
    { href: '/services', label: 'Services', icon: Wrench },
    { href: '/gallery', label: 'Gallery', icon: Images },
    { href: '/settings', label: 'Settings', icon: Settings },
];

export function BackButton() {
    const goBack = () => (window.history.length > 1 ? window.history.back() : router.visit('/dashboard'));
    return (
        <button className="btn btn-outline btn-sm" onClick={goBack}>
            <ArrowLeft size={16} /> Back
        </button>
    );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
    const { url, props } = usePage();
    const path = url.split('?')[0];
    const admin = useAdmin();
    const flash = useFlash();
    const flashError = useFlashError();
    const pending = usePending();
    const fresh = useLiveAlerts(pending, 'pending');
    const [askLogout, setAskLogout] = useState(false);
    const [light, setLight] = useState(getTheme() === 'light');
    const flashObject = (props as any).flash;

    useEffect(() => {
        if (!admin) router.visit('/login', { replace: true });
    }, [admin]);

    // Success sound whenever the server sends a success message.
    useEffect(() => {
        if (flash) playSuccess();
    }, [flashObject]);

    if (!admin) return null;

    const doLogout = () => {
        router.post('/logout');
    };

    const toggleTheme = () => {
        const next = !light;
        setLight(next);
        setTheme(next ? 'light' : 'dark');
    };

    const isActive = (href: string) => path === href || path.startsWith(href + '/');

    const badge = (href: string) =>
        href === '/appointments' && pending > 0 ? <span className="nav-badge">{pending > 99 ? '99+' : pending}</span> : null;

    return (
        <div className="shell">
            {/* Desktop sidebar */}
            <aside className="side">
                <img src="/images/logo.jpg" alt="MZ Autoworks" className="side-logo logo-img" />
                {nav.map((n) => {
                    const Icon = n.icon;
                    return (
                        <Link key={n.href} href={n.href} className={`nav-item ${isActive(n.href) ? 'active' : ''}`}>
                            <Icon size={20} /> {n.label}
                            {badge(n.href)}
                        </Link>
                    );
                })}
                <div className="nav-spacer" />
                <button className="nav-item" onClick={toggleTheme}>
                    {light ? <Moon size={20} /> : <Sun size={20} />} {light ? 'Dark mode' : 'Light mode'}
                </button>
                <button className="nav-item logout" onClick={() => setAskLogout(true)}>
                    <LogOut size={20} /> Logout
                </button>
            </aside>

            {/* Phone top bar */}
            <div className="mobile-top">
                <img src="/images/logo.jpg" alt="MZ Autoworks" className="logo-img" />
                <div className="mobile-top-right">
                    <button className="icon-btn" aria-label="Toggle light mode" onClick={toggleTheme}>
                        {light ? <Moon size={18} /> : <Sun size={18} />}
                    </button>
                    <button className="icon-btn" aria-label="Logout" onClick={() => setAskLogout(true)}>
                        <LogOut size={18} />
                    </button>
                </div>
            </div>

            {fresh && (
                <Link href="/appointments" className="toast" role="status">
                    New booking request! Tap to review it.
                </Link>
            )}

            <main className="content">
                {flash && <div className="alert">{flash}</div>}
                {flashError && <div className="alert alert-err">{flashError}</div>}
                {!admin.canEdit && (
                    <div className="alert alert-warn">
                        View-only account: you can look at everything, but adding, editing and deleting are turned off.
                    </div>
                )}
                {children}
            </main>

            {/* Phone bottom navigation */}
            <nav className="bottom-nav">
                {nav.map((n) => {
                    const Icon = n.icon;
                    return (
                        <Link key={n.href} href={n.href} className={isActive(n.href) ? 'active' : ''}>
                            <Icon size={20} /> {n.label}
                            {badge(n.href)}
                        </Link>
                    );
                })}
            </nav>

            <ConfirmModal
                open={askLogout}
                title="Log out?"
                confirmText="Log out"
                danger
                onConfirm={doLogout}
                onCancel={() => setAskLogout(false)}
            >
                <p>Are you sure you want to log out of the admin panel?</p>
            </ConfirmModal>
        </div>
    );
}