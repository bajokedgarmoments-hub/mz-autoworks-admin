export type Status = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export type Appointment = {
    id: number;
    customer: string;
    contact: string;
    email: string;
    vehicle: string;
    vehicleType: string;
    service: string;
    date: string;
    dateIso: string;
    time: string;
    status: Status;
    notes: string;
    submitted: string;
    paid: boolean;
};

export type Service = {
    id: number;
    name: string;
    description: string;
    price: string;
    active: boolean;
    image: string | null;
};

export type Photo = { id: number; title: string; category: string; image: string | null };

export type CustomerRow = {
    id: number;
    name: string;
    contact: string;
    email: string;
    bookings: number;
    completed: number;
    last: string;
    joined: string;
};

export const categories = ['PPF', 'Undercoating', 'Ceramic Coating', 'PMS', 'Paint Correction', 'Premium Carwash'];
export const vehicleTypes = ['Sedan', 'SUV', 'Pickup', 'Van', 'Hatchback', 'Motorcycle', 'Other'];

/** Built-in sample photos (stored in public/images). Used when no photo was uploaded. */
const DEFAULT_IMAGES: [RegExp, string][] = [
    [/ppf|paint protection/i, '/images/ppf.jpg'],
    [/undercoat/i, '/images/undercoating.jpg'],
    [/ceramic/i, '/images/ceramic-coating.jpg'],
    [/pms|maintenance/i, '/images/pms.jpg'],
    [/correction|polish/i, '/images/paint-correction.jpg'],
    [/carwash|car wash|wash/i, '/images/premium-carwash.jpg'],
];

export function defaultImageFor(text?: string | null): string | null {
    if (!text) return null;
    for (const [pattern, src] of DEFAULT_IMAGES) {
        if (pattern.test(text)) return src;
    }
    return null;
}

/** Today's date in the browser's local time, as YYYY-MM-DD. */
export function todayIso(): string {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}