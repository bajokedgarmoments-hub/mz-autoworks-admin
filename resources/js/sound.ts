import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

// Sounds are made with the browser's Web Audio, so no sound files are needed.
const NOTIFY_KEY = 'mz_admin_notify';

let ctx: AudioContext | null = null;

function soundOn(): boolean {
    try {
        return localStorage.getItem(NOTIFY_KEY) !== '0';
    } catch {
        return true;
    }
}

function getCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
        const AC = window.AudioContext || (window as any).webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
}

function note(freq: number, start: number, duration: number, volume = 0.18) {
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    const t = c.currentTime + start;
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + duration + 0.05);
}

/** Two-note "ding" for a new booking request. */
export function playChime() {
    if (!soundOn()) return;
    note(880, 0, 0.25);
    note(1318, 0.18, 0.45);
    try {
        navigator.vibrate?.([120, 60, 120]);
    } catch {}
}

/** Short rising tune for a successful action. */
export function playSuccess() {
    if (!soundOn()) return;
    note(523, 0, 0.18);
    note(659, 0.14, 0.18);
    note(784, 0.28, 0.4);
}

/**
 * Checks the server every 10 seconds for a changed counter (for example pending bookings).
 * When the number goes up it plays a sound, shows a short pop-up and refreshes the page data.
 * Returns true for 5 seconds after a new item arrives.
 */
export function useLiveAlerts(value: number, prop: string): boolean {
    const prev = useRef(value);
    const [fresh, setFresh] = useState(false);

    // Browsers only allow sound after the first click, so unlock it on the first click.
    useEffect(() => {
        const unlock = () => {
            getCtx();
        };
        window.addEventListener('pointerdown', unlock, { once: true });
        return () => window.removeEventListener('pointerdown', unlock);
    }, []);

    useEffect(() => {
        const timer = setInterval(() => {
            if (!document.hidden) router.reload({ only: [prop] });
        }, 10000);
        return () => clearInterval(timer);
    }, [prop]);

    useEffect(() => {
        if (value > prev.current) {
            prev.current = value;
            router.reload();
            if (soundOn()) {
                playChime();
                setFresh(true);
                const t = setTimeout(() => setFresh(false), 5000);
                return () => clearTimeout(t);
            }
        }
        prev.current = value;
    }, [value]);

    return fresh;
}