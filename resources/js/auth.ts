import { usePage } from '@inertiajs/react';

export type AdminUser = {
    id: number;
    name: string;
    username: string;
    isSuper: boolean;
    canEdit: boolean;
    mustChangePassword: boolean;
};

const THEME_KEY = 'mz_theme';
const NOTIFY_KEY = 'mz_admin_notify';

/** The logged-in admin (comes from Laravel on every page). */
export function useAdmin(): AdminUser | null {
    const { props } = usePage();
    return ((props as any).auth?.user ?? null) as AdminUser | null;
}

/** One-time success message from Laravel (for example "Service added."). */
export function useFlash(): string | null {
    const { props } = usePage();
    return ((props as any).flash?.success ?? null) as string | null;
}

/** One-time error message from Laravel (for example the view-only warning). */
export function useFlashError(): string | null {
    const { props } = usePage();
    return ((props as any).flash?.error ?? null) as string | null;
}

/** Number of pending booking requests (shown as a badge). */
export function usePending(): number {
    const { props } = usePage();
    return Number((props as any).pending ?? 0);
}

export function getTheme(): 'dark' | 'light' {
    try {
        return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
    } catch {
        return 'dark';
    }
}

export function setTheme(theme: 'dark' | 'light') {
    try {
        localStorage.setItem(THEME_KEY, theme);
    } catch {}
    document.documentElement.setAttribute('data-theme', theme);
}

export function getNotify(): boolean {
    try {
        return localStorage.getItem(NOTIFY_KEY) !== '0';
    } catch {
        return true;
    }
}

export function setNotify(value: boolean) {
    try {
        localStorage.setItem(NOTIFY_KEY, value ? '1' : '0');
    } catch {}
}