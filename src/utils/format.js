export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const pct = (mrp, price) => (mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);
export const dt = (d) => (d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '-');
export const statusLabel = (s) => String(s || '').replace(/_/g, ' ');
export const palette = ['#fde68a', '#bfdbfe', '#fecaca', '#d9f99d', '#e9d5ff', '#fbcfe8', '#a7f3d0', '#fed7aa'];
