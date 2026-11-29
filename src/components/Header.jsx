import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useData } from '../store/hooks';
import { fetchData } from '../store/dataSlice';
import { checkPincode } from '../store/cartSlice';
import { openPin } from '../store/uiSlice';
import { logout } from '../store/authSlice';
import { Modal } from './common';
import logo from '../logo.png';

const SearchIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>;
const CartIcon = () => <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.1L21 8H6"/></svg>;
const PinIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s7-5.6 7-11a7 7 0 0 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>;
const MenuIcon = () => <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>;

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
    <>
    <div className="topbar">⚡ Building Floors Since 2000 · Materials delivered in 60 minutes across Nizamabad, Armoor & Kamareddy · Free delivery above ₹10,000</div>
    <header className="header">
      <div className="container hrow">
        <button className="burger" aria-label="Menu" onClick={() => setMobileMenu(!mobileMenu)}><MenuIcon /></button>
        <Link to="/" className="logochip" aria-label="Bright Look Homes"><img src={logo} alt="Brightlook Homes" /></Link>
        <button className="pinbtn" onClick={() => dispatch(openPin(true))}>
          <span className="pin-ico"><PinIcon /></span>
          <span>
            <small>{service ? `Delivery in ${service.eta_minutes} mins` : 'Deliver to'}</small>
            <b>{service ? `${service.pincode} · ${service.area}` : 'Select pincode'}</b>
          </span>
        </button>
        <form className="search" onSubmit={submit}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for Cement, Plywood, Fevicol…" onBlur={() => setTimeout(() => setSugg(null), 150)} />
          <button aria-label="Search"><SearchIcon /></button>
          {sugg && (sugg.products.length > 0 || sugg.categories.length > 0) && (
            <div className="sugg">
              {sugg.categories.map((c) => <Link key={c.slug} to={`/collections/${c.slug}`}>📂 {c.name}</Link>)}
              {sugg.products.map((p) => <Link key={p.handle} to={`/products/${p.handle}`}>{p.title}</Link>)}
            </div>
          )}
        </form>
        {user ? (
          <div className="userbox">
            <Link to="/account/orders" className="hlink"><small>Hello, {user.name || user.phone}</small><b>Account &amp; Orders</b></Link>
            {user.role !== 'customer' && <Link to="/admin" className="hlink"><small>Staff</small><b>Admin</b></Link>}
            <button className="hlink" onClick={() => { dispatch(logout()); nav('/'); }}><small>Not you?</small><b>Logout</b></button>
          </div>
        ) : (
          <Link to="/login" className="hlink"><small>Hello, sign in</small><b>Account &amp; Lists</b></Link>
        )}
        <Link to="/cart" className="cartbtn" aria-label="Cart"><span className="cart-ico"><CartIcon />{count > 0 && <span className="cnt">{count}</span>}</span><span>Cart</span></Link>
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
          <Link to="/pages/home-construction-calculator" className="calc-link">Home Construction Calculator</Link>
        </div>
      </nav>
      {pinOpen && <PinModal />}
    </header>
    </>
  );
}
