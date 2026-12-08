import { Head, router } from '@inertiajs/react';
import { useEffect } from 'react';
import { useAdmin } from '../auth';

export default function Splash() {
    const admin = useAdmin();

    useEffect(() => {
        const t = setTimeout(() => {
            router.visit(admin ? '/dashboard' : '/login', { replace: true });
        }, 1400);
        return () => clearTimeout(t);
    }, []);

    return (
        <div className="splash">
            <Head title="Welcome" />
            <img src="/images/logo.jpg" alt="MZ Autoworks" className="logo-img" />
            <div className="spinner" />
            <p>Admin Panel</p>
        </div>
    );
}