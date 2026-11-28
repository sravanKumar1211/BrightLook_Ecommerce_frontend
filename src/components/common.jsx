import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { dismissToast } from '../store/uiSlice';
import { imgUrl } from '../api/client';
import { palette, statusLabel } from '../utils/format';

/** Image with a coloured initial placeholder (no external assets needed). */
export function Img({ src, alt = '', size = 120, seed = 0 }) {
  if (src) return <img src={imgUrl(src)} alt={alt} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />;
  const letter = (alt || '?').trim().charAt(0).toUpperCase();
  return (
    <div className="ph" style={{ background: palette[Math.abs(Number(seed) || 0) % palette.length], fontSize: size / 2.6 }}>
      {letter}
    </div>
  );
}

export const Spinner = () => <div className="spinner" aria-label="Loading" />;

export const ErrorBox = ({ message }) => (message ? <div className="alert error">{message}</div> : null);

export const Empty = ({ title, children }) => (
  <div className="empty">
    <div className="empty-ico">📦</div>
    <h3>{title}</h3>
    {children}
  </div>
);

export const Badge = ({ status }) => <span className={`badge b-${status}`}>{statusLabel(status)}</span>;

export function Pager({ page, limit, total, onChange }) {
  const pages = Math.ceil((total || 0) / (limit || 20));
  if (pages <= 1) return null;
  return (
    <div className="pager">
      <button className="btn sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>‹ Prev</button>
      <span>Page {page} of {pages}</span>
      <button className="btn sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next ›</button>
    </div>
  );
}

export function Toasts() {
  const toasts = useSelector((s) => s.ui.toasts);
  const dispatch = useDispatch();
  useEffect(() => {
    const timers = toasts.map((t) => setTimeout(() => dispatch(dismissToast(t.id)), 3500));
    return () => timers.forEach(clearTimeout);
  }, [toasts, dispatch]);
  return (
    <div className="toasts">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`} onClick={() => dispatch(dismissToast(t.id))}>{t.message}</div>
      ))}
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-h"><h3>{title}</h3><button className="x" onClick={onClose}>×</button></div>
        {children}
      </div>
    </div>
  );
}
