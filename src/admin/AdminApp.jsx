import { useState } from 'react';
import { Routes, Route, NavLink, Navigate, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { adminLogin, logout, clearAuthError } from '../store/authSlice';
import { ErrorBox } from '../components/common';
import logo from '../logo.png';
import { Dashboard, Orders, OrderDetail, Inventory, Customers, CustomerDetail, Returns, Tickets, Settings, AuditLogs } from './pages';
import { Products, ProductForm } from './Products';
import CrudPage from './CrudPage';
import { CRUD } from './crudConfig';

const STAFF = ['admin', 'ops', 'catalog', 'support', 'finance'];

// [path, label, icon, roles allowed (admin always)]
const MENU = [
  ['dashboard', 'Dashboard', '📊', ['ops', 'finance', 'support', 'catalog']],
  ['orders', 'Orders', '🧾', ['ops', 'finance', 'support']],
  ['products', 'Products', '📦', ['catalog', 'ops']],
  ['categories', 'Categories', '🗂️', ['catalog']],
  ['brands', 'Brands', '🏷️', ['catalog']],
  ['inventory', 'Inventory', '🏬', ['ops', 'catalog']],
  ['customers', 'Customers', '👥', ['support', 'ops', 'finance']],
  ['returns', 'Returns', '↩️', ['support', 'finance', 'ops']],
  ['tickets', 'Support Tickets', '🎧', ['support']],
  ['coupons', 'Coupons', '🎟️', ['finance']],
  ['banners', 'Banners', '🖼️', ['catalog']],
  ['warehouses', 'Warehouses', '🏭', ['ops']],
  ['pincodes', 'Pincodes / Serviceability', '📍', ['ops']],
  ['riders', 'Riders', '🛵', ['ops']],
  ['articles', 'Knowledge Hub', '📚', ['catalog']],
  ['faqs', 'FAQs', '❓', ['catalog', 'support']],
  ['content-pages', 'Pages & Policies', '📄', ['catalog']],
  ['testimonials', 'Testimonials', '💬', ['catalog']],
  ['price-lists', 'Price List Pages', '💲', ['catalog']],
  ['calculator-rates', 'Calculator Rates', '🧮', ['ops', 'finance']],
  ['settings', 'Settings', '⚙️', []],
  ['audit-logs', 'Audit Logs', '🕵️', []],
];

const GROUPS = [
  ['Overview', ['dashboard']],
  ['Sales', ['orders', 'customers', 'returns', 'tickets', 'coupons']],
  ['Catalog', ['products', 'categories', 'brands', 'inventory', 'price-lists', 'calculator-rates']],
  ['Operations', ['warehouses', 'pincodes', 'riders']],
  ['Content', ['banners', 'articles', 'faqs', 'content-pages', 'testimonials']],
  ['System', ['settings', 'audit-logs']],
];

function AdminLogin() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.auth);
  const [email, setEmail] = useState('admin@buildrun.test');
  const [password, setPassword] = useState('');
  return (
    <div className="adminlogin">
      <form className="card pad stack" onSubmit={(e) => { e.preventDefault(); dispatch(clearAuthError()); dispatch(adminLogin({ email, password })); }}>
        <div className="adminlogo"><img src={logo} alt="Bright Look Homes" /><span>Admin portal</span></div>
        <p className="muted small" style={{ margin: 0 }}>Sign in with your staff account to manage orders, catalog and customers.</p>
        <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
        <ErrorBox message={error} />
        <button className="btn primary" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        <Link to="/" className="center small">← Back to store</Link>
      </form>
    </div>
  );
}

export default function AdminApp() {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  if (!user || !STAFF.includes(user.role)) return <AdminLogin />;
  const menu = MENU.filter(([, , , roles]) => user.role === 'admin' || roles.includes(user.role));
  const first = menu[0]?.[0] || 'dashboard';

  const byPath = Object.fromEntries(menu.map((m) => [m[0], m]));
  return (
    <div className="admin">
      <div className="admintop">
        <button className="burger dark" aria-label="Menu" onClick={() => setOpen(!open)}>☰</button>
        <Link to="/admin" className="adminbrand"><img src={logo} alt="Bright Look Homes" /><span>Admin</span></Link>
        <span className="grow" />
        <Link to="/" className="hp-ghost">View store ↗</Link>
        <span className="adminuser"><b>{user.name || user.email}</b><small>{user.role}</small></span>
        <button className="adminout" onClick={() => { dispatch(logout()); nav('/admin'); }}>Logout</button>
      </div>
      <div className="adminshell">
        {open && <div className="adminscrim" onClick={() => setOpen(false)} />}
        <aside className={`sidebar ${open ? 'open' : ''}`}>
          {GROUPS.map(([title, paths]) => {
            const items = paths.map((p) => byPath[p]).filter(Boolean);
            if (!items.length) return null;
            return (
              <div key={title} className="navsec">
                <h6>{title}</h6>
                {items.map(([path, label, icon]) => <NavLink key={path} to={`/admin/${path}`} onClick={() => setOpen(false)}><span className="navico">{icon}</span>{label}</NavLink>)}
              </div>
            );
          })}
        </aside>
        <div className="adminmain">
        <div className="adminbody">
          <Routes>
            <Route index element={<Navigate to={first} replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="products" element={<Products />} />
            <Route path="products/new" element={<ProductForm />} />
            <Route path="products/:id" element={<ProductForm />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="customers" element={<Customers />} />
            <Route path="customers/:id" element={<CustomerDetail />} />
            <Route path="returns" element={<Returns />} />
            <Route path="tickets" element={<Tickets />} />
            <Route path="settings" element={<Settings />} />
            <Route path="audit-logs" element={<AuditLogs />} />
            {Object.entries(CRUD).map(([path, cfg]) => <Route key={path} path={path} element={<CrudPage key={path} entity={path} cfg={cfg} />} />)}
            <Route path="*" element={<div>Not found</div>} />
          </Routes>
        </div>
        </div>
      </div>
    </div>
  );
}
