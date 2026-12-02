import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchData } from '../store/dataSlice';
import { checkPincode } from '../store/cartSlice';
import { openPin } from '../store/uiSlice';
import { logout } from '../store/authSlice';
import { Modal } from './common';
import logo from '../logo.png';

const Ico = ({ d, size = 22, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children || <path d={d} />}</svg>
);
const SearchIcon = () => <Ico><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></Ico>;
const PinIcon = () => <Ico><path d="M12 21s7-5.6 7-11a7 7 0 0 0-14 0c0 5.4 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></Ico>;
const UserIcon = () => <Ico size={18}><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></Ico>;
const CartIcon = () => <Ico size={22}><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.6 12.2a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.1L21 8H6" /></Ico>;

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
  const [q, setQ] = useState('');
  const [sugg, setSugg] = useState(null);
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
    <header className="hp-header">
      <div className="container hp-bar">
        <Link to="/" className="hp-logo" aria-label="Bright Look Homes"><img src={logo} alt="Bright Look Homes" /></Link>
        <nav className="hp-nav" aria-label="Main">
          <Link to="/">Home</Link>
          <Link to="/shop-by-category">Categories</Link>
          <Link to="/#locations">Locations</Link>
          <Link to="/knowledge-hub">Blog</Link>
          <Link to="/pages/about-us">About</Link>
        </nav>
        <button className="hp-loc" onClick={() => dispatch(openPin(true))}>
          <PinIcon />
          <span>
            <b>{service ? `${service.pincode} · ${service.area}` : 'Add your location'}</b>
            <small>{service ? `Delivery in ${service.eta_minutes} mins` : 'To see items in your area'}</small>
          </span>
        </button>
        <div className="hp-actions">
          {user ? (
            <>
              <Link to="/account/orders" className="hp-signin"><UserIcon />{(user.name || user.phone || 'Account').toString().split(' ')[0]}</Link>
              {user.role !== 'customer' && <Link to="/admin" className="hp-ghost">Admin</Link>}
              <button className="hp-ghost" onClick={() => { dispatch(logout()); nav('/'); }}>Logout</button>
            </>
          ) : (
            <Link to="/login" className="hp-signin"><UserIcon />Sign in</Link>
          )}
          <Link to="/cart" className="hp-cart" aria-label="Cart"><CartIcon /><span>Cart</span>{count > 0 && <span className="cnt">{count}</span>}</Link>
        </div>
      </div>
      <div className="container hp-searchrow">
        <form className="hp-search" onSubmit={submit}>
          <SearchIcon />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder='Search for "cement"' onBlur={() => setTimeout(() => setSugg(null), 150)} aria-label="Search products" />
          {sugg && (sugg.products.length > 0 || sugg.categories.length > 0) && (
            <div className="sugg">
              {sugg.categories.map((c) => <Link key={c.slug} to={`/collections/${c.slug}`}>📂 {c.name}</Link>)}
              {sugg.products.map((p) => <Link key={p.handle} to={`/products/${p.handle}`}>{p.title}</Link>)}
            </div>
          )}
        </form>
      </div>
      {pinOpen && <PinModal />}
    </header>
  );
}
