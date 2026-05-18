import { useEffect } from 'react';

const icons = {
  Success: (
    <svg viewBox="0 0 64 64" fill="none" className="modal-icon">
      <circle cx="32" cy="32" r="32" fill="#10b981" fillOpacity="0.15"/>
      <circle cx="32" cy="32" r="24" fill="#10b981" fillOpacity="0.25"/>
      <path d="M20 33l8 8 16-16" stroke="#10b981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Failed: (
    <svg viewBox="0 0 64 64" fill="none" className="modal-icon">
      <circle cx="32" cy="32" r="32" fill="#ef4444" fillOpacity="0.15"/>
      <circle cx="32" cy="32" r="24" fill="#ef4444" fillOpacity="0.25"/>
      <path d="M22 22l20 20M42 22L22 42" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round"/>
    </svg>
  ),
  Pending: (
    <svg viewBox="0 0 64 64" fill="none" className="modal-icon">
      <circle cx="32" cy="32" r="32" fill="#f59e0b" fillOpacity="0.15"/>
      <circle cx="32" cy="32" r="24" fill="#f59e0b" fillOpacity="0.25"/>
      <path d="M32 20v12l7 7" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
};

const colors = {
  Success: { bg: '#10b981', light: 'rgba(16,185,129,0.1)', text: '#065f46' },
  Failed:  { bg: '#ef4444', light: 'rgba(239,68,68,0.1)',  text: '#7f1d1d' },
  Pending: { bg: '#f59e0b', light: 'rgba(245,158,11,0.1)', text: '#78350f' },
};

const messages = {
  Success: 'Your payment was processed successfully!',
  Failed:  'Payment failed. Please try again.',
  Pending: 'Your payment is being processed. Please wait.',
};

export default function Modal({ status, onClose }) {
  const c = colors[status] || colors.Pending;

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}
        style={{ '--modal-color': c.bg, '--modal-light': c.light, '--modal-text': c.text }}>
        <div className="modal-icon-wrap">{icons[status] || icons.Pending}</div>
        <h2 className="modal-title" style={{ color: c.bg }}>{status}</h2>
        <p className="modal-msg">{messages[status] || messages.Pending}</p>
        <button className="modal-btn" style={{ background: c.bg }} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
