import { ReactNode } from 'react';

export default function ConfirmModal({
    open,
    title,
    children,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    danger = false,
    onConfirm,
    onCancel,
}: {
    open: boolean;
    title: string;
    children: ReactNode;
    confirmText?: string;
    cancelText?: string;
    danger?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    if (!open) return null;
    return (
        <div className="modal-backdrop" onClick={onCancel}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <h3>{title}</h3>
                <div>{children}</div>
                <div className="modal-actions">
                    <button className="btn btn-outline" onClick={onCancel}>{cancelText}</button>
                    <button className={`btn ${danger ? 'btn-danger-fill' : ''}`} onClick={onConfirm}>{confirmText}</button>
                </div>
            </div>
        </div>
    );
}