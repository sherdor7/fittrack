import React from 'react';

export default function Modal({ show, onClose, title, children }) {
  if (!show) return null;
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-sheet">
        <div className="modal-handle" />
        {title && <div className="modal-title">{title}</div>}
        {children}
      </div>
    </div>
  );
}

export function ModalField({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label className="field-label">{label}</label>}
      {children}
    </div>
  );
}
