import { CarFront } from 'lucide-react';
import { useState } from 'react';
import { defaultImageFor } from '../data';

export default function Thumb({ src, label, hint }: { src?: string | null; label?: string; hint?: string }) {
    const [failed, setFailed] = useState<string | null>(null);

    // Order: uploaded photo, then the built-in photo for that service, then a car icon.
    const photo = src ?? defaultImageFor(hint ?? label);
    const showPhoto = !!photo && failed !== photo;

    return (
        <div className="img-ph">
            {showPhoto ? (
                <img src={photo as string} alt={label ?? ''} className="ph-photo" decoding="async" onError={() => setFailed(photo)} />
            ) : (
                <CarFront className="ph-icon" strokeWidth={1.2} />
            )}
        </div>
    );
}