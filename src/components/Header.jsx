import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useData } from '../store/hooks';
import { fetchData } from '../store/dataSlice';
import { checkPincode } from '../store/cartSlice';
import { openPin } from '../store/uiSlice';
import { logout } from '../store/authSlice';
import { Modal } from './common';

function PinModal() {
  const dispatch = useDispatch();
  const { pincode, service, pinError } = useSelector((s) => s.cart);
  const [pin, setPin] = useState(pincode);
  const check = async (e) => {
    e.preventDefault();
    const r = await dispatch(checkPincode(pin));
    if (r.payload?.serviceable) dispatch(openPin(false));
  };
  return (
    <Modal title="Check delivery to your location" onClose={() => dispatch(openPin(false))}>
      <form onSubmit={check} className="stack">
        <input className="input" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Enter 6-digit pincode" autoFocus />
        {pinError && <div className="alert error">{pinError}</div>}
        {service && !pinError && <div className="alert ok">Delivering to {service.area} in {service.eta_minutes} mins</div>}
        <button className="btn primary" disabled={pin.length !== 6}>Check</button>
      </form>
    </Modal>
  );
}

export default function Header() {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const { items, service } = useSelector((s) => s.cart);
  const { user } = useSelector((s) => s.auth);
  const pinOpen = useSelector((s) => s.ui.pinModal);
  const { data: cats } = useData('categories', '/categories');
  const [q, setQ] = useState('');
  const [sugg, setSugg] = useState(null);
  const [menu, setMenu] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const timer = useRef();
  const count = items.reduce((s, i) => s + i.qty, 0);

  useEffect(() => {
    clearTimeout(timer.current);
    if (q.trim().length < 2) { setSugg(null); return; }
    timer.current = setTimeout(async () => {
      const r = await dispatch(fetchData({ key: 'suggest', url: '/search/suggest', params: { q } }));
      setSugg(r.payload || null);
    }, 250);
    return () => clearTimeout(timer.current);
  }, [q, dispatch]);

  const submit = (e) => {
    e.preventDefault();
    if (q.trim()) { nav(`/search?q=${encodeURIComponent(q.trim())}`); setSugg(null); }
  };

  return (
    <header className="header">
      <div className="topbar">⚡ Building Floors Since 2000 · Materials delivered in 60 minutes across Nizamabad, Armoor & Kamareddy · Free delivery above ₹10,000</div>
      <div className="container hrow">
        <button className="burger" onClick={() => setMobileMenu(!mobileMenu)}>☰</button>
        <Link to="/" className="logo">Bright<span>Look</span> Homes</Link>
        <button className="pinbtn" onClick={() => dispatch(openPin(true))}>
          <small>{service ? `${service.eta_minutes} mins` : 'Deliver to'}</small>
          <b>📍 {service ? `${service.pincode} · ${service.area}` : 'Select pincode'}</b>
        </button>
        <form className="search" onSubmit={submit}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for Cement, Plywood, Fevicol…" onBlur={() => setTimeout(() => setSugg(null), 150)} />
          <button>🔍</button>
          {sugg && (sugg.products.length > 0 || sugg.categories.length > 0) && (
            <div className="sugg">
              {sugg.categories.map((c) => <Link key={c.slug} to={`/collections/${c.slug}`}>📂 {c.name}</Link>)}
              {sugg.products.map((p) => <Link key={p.handle} to={`/products/${p.handle}`}>{p.title}</Link>)}
            </div>
          )}
        </form>
        {user ? (
          <div className="userbox">
            <Link to="/account/orders" className="hlink">👤 {user.name || user.phone}</Link>
            {user.role !== 'customer' && <Link to="/admin" className="hlink">Admin</Link>}
            <button className="hlink" onClick={() => { dispatch(logout()); nav('/'); }}>Logout</button>
          </div>
        ) : (
          <Link to="/login" className="hlink">Login</Link>
        )}
        <Link to="/cart" className="cartbtn">🛒 Cart{count > 0 && <span className="cnt">{count}</span>}</Link>
      </div>
      <nav className={`catnav ${mobileMenu ? 'open' : ''}`}>
        <div className="container catrow" onMouseLeave={() => setMenu(false)}>
          {(cats || []).map((g) => (
            <div key={g.id} className="navgrp" onMouseEnter={() => setMenu(g.id)}>
              <Link to={`/collections/${g.children[0]?.slug || ''}`}>{g.name}</Link>
              {menu === g.id && (
                <div className="mega">
                  {g.children.map((c) => <Link key={c.id} to={`/collections/${c.slug}`} onClick={() => setMenu(false)}>{c.icon} {c.name}</Link>)}
                </div>
              )}
            </div>
          ))}
          <Link to="/pages/home-construction-calculator" className="calc-link">🧮 Home Construction Calculator</Link>
        </div>
      </nav>
      {pinOpen && <PinModal />}
    </header>
  );
}
