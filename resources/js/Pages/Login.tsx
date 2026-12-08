import { Head, router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { getTheme, setTheme } from '../auth';

export default function Login() {
    const [identity, setIdentity] = useState('');
    const [password, setPassword] = useState('');
    const [show, setShow] = useState(false);
    const [remember, setRemember] = useState(false);
    const [light, setLight] = useState(getTheme() === 'light');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [busy, setBusy] = useState(false);

    const toggleTheme = () => {
        const next = !light;
        setLight(next);
        setTheme(next ? 'light' : 'dark');
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const err: Record<string, string> = {};
        if (!identity.trim()) err.identity = 'Email or username is required.';
        if (!password) err.password = 'Password is required.';
        setErrors(err);
        if (Object.keys(err).length) return;

        setBusy(true);
        router.post(
            '/login',
            { identity, password, remember },
            {
                onError: (errs) => setErrors(errs),
                onFinish: () => setBusy(false),
            },
        );
    };

    return (
        <div className="login-wrap">
            <Head title="Admin Login" />
            <button className="icon-btn login-theme" aria-label="Toggle light mode" onClick={toggleTheme}>
                {light ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <div className="card login-card">
                <img src="/images/logo.jpg" alt="MZ Autoworks" className="logo-img" />
                <h1>Admin Login</h1>
                <form onSubmit={submit} noValidate>
                    {errors.form && <div className="error" style={{ marginBottom: 12 }}>{errors.form}</div>}
                    <div className="field">
                        <label>Email or username</label>
                        <input className="input" value={identity} onChange={(e) => setIdentity(e.target.value)} autoFocus />
                        {errors.identity && <span className="error">{errors.identity}</span>}
                    </div>
                    <div className="field">
                        <label>Password</label>
                        <div className="pw-wrap">
                            <input
                                className="input"
                                type={show ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button type="button" className="pw-toggle" onClick={() => setShow(!show)}>
                                {show ? 'Hide' : 'Show'}
                            </button>
                        </div>
                        {errors.password && <span className="error">{errors.password}</span>}
                    </div>
                    <label className="check">
                        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                        Remember me
                    </label>
                    <button type="submit" className="btn btn-block" disabled={busy}>Login</button>
                </form>
            </div>
        </div>
    );
}