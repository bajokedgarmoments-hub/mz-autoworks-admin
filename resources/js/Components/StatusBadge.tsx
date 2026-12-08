export default function StatusBadge({ status }: { status: string }) {
    return <span className={`badge b-${status.toLowerCase()}`}>{status}</span>;
}