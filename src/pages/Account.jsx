import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useData } from '../store/hooks';
import { saveData, removeData } from '../store/dataSlice';
import { toast } from '../store/uiSlice';
import { fetchMe } from '../store/authSlice';
import { inr, dt } from '../utils/format';
import { Spinner, ErrorBox, Empty, Badge, Img } from '../components/common';
import api from '../api/client';

export function AccountLayout() {
  return (
    <div className="container acct">
      <aside className="card pad">
        <NavLink to="/account/orders">📦 My Orders</NavLink>
        <NavLink to="/account/addresses">📍 Addresses</NavLink>
        <NavLink to="/account/wallet">👛 Wallet & Cashback</NavLink>
        <NavLink to="/account/profile">👤 Profile</NavLink>
      </aside>
      <main><Outlet /></main>
    </div>
  );
}

export function Orders() {
  const { data, loading } = useData('myorders', '/orders');
  if (loading && !data) return <Spinner />;
  if (!data?.length) return <Empty title="No orders yet"><Link to="/" className="btn primary">Start shopping</Link></Empty>;
  return (
    <div className="stack">
      <h2>My Orders</h2>
      {data.map((o) => (
        <Link key={o.id} to={`/account/orders/${o.id}`} className="card pad orderrow">
          <div><b>#{o.order_no}</b><div className="muted small">{dt(o.placed_at)}</div></div>
          <div className="muted small grow">{(o.items || []).map((i) => `${i.title} × ${i.qty}`).join(', ').slice(0, 110)}</div>
          <div><b>{inr(o.total)}</b><div><Badge status={o.status} /></div></div>
        </Link>
      ))}
    </div>
  );
}

const STEPS = ['placed', 'confirmed', 'packed', 'out_for_delivery', 'delivered'];

export function OrderDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { data: o, loading, error, reload } = useData('myorder', `/orders/${id}`);
  const [ret, setRet] = useState(null);
  const [reason, setReason] = useState('quality');
  if (error) return <ErrorBox message={error} />;
  if (loading || !o) return <Spinner />;
  const step = STEPS.indexOf(o.status);
  const cancellable = ['placed', 'confirmed'].includes(o.status) && Date.now() - new Date(o.placed_at) < 10 * 60000;
  const returnable = o.status === 'delivered' && o.delivered_at && Date.now() - new Date(o.delivered_at) < 24 * 3600000;

  const act = async (url, body, msg) => {
    const r = await dispatch(saveData({ url, body }));
    dispatch(toast(r.error ? r.payload : msg, r.error ? 'error' : 'success'));
    if (!r.error) { setRet(null); reload(); }
  };

  return (
    <div className="stack">
      <div className="card pad">
        <div className="between"><h2>Order #{o.order_no}</h2><Badge status={o.status} /></div>
        <div className="muted small">Placed {dt(o.placed_at)} · {o.payment_method === 'cod' ? 'Pay on delivery' : 'Paid online'} ({o.payment_status}){o.eta_minutes && o.status !== 'delivered' && o.status !== 'cancelled' ? ` · ETA ${o.eta_minutes} min` : ''}</div>
        {o.status !== 'cancelled' && (
          <div className="track">
            {STEPS.map((s, i) => <div key={s} className={`tstep ${i <= step ? 'done' : ''}`}><i>{i <= step ? '✓' : i + 1}</i><span>{s.replace(/_/g, ' ')}</span></div>)}
          </div>
        )}
        {o.delivery?.rider_name && o.status === 'out_for_delivery' && (
          <div className="alert ok">🚚 {o.delivery.rider_name} ({o.delivery.vehicle}) · {o.delivery.rider_phone} · Delivery OTP: <b>{o.delivery.delivery_otp}</b></div>
        )}
      </div>
      <div className="card pad">
        <h3>Items</h3>
        {o.items.map((i) => (
          <div key={i.id} className="cline plain">
            <div className="cimg"><Img src={i.image_url} alt={i.title} seed={i.product_id} size={50} /></div>
            <div className="cinfo"><Link to={`/products/${i.handle}`}>{i.title}</Link><div className="muted small">{i.variant_title}</div></div>
            <span>{i.qty} × {inr(i.unit_price)}</span><b>{inr(i.line_total)}</b>
            {returnable && <button className="btn sm" onClick={() => setRet(i.id)}>Return</button>}
          </div>
        ))}
        <div className="srow"><span>Subtotal</span><b>{inr(o.subtotal)}</b></div>
        {o.discount > 0 && <div className="srow green"><span>Discount</span><b>−{inr(o.discount)}</b></div>}
        <div className="srow"><span>Delivery</span><b>{o.delivery_fee ? inr(o.delivery_fee) : 'FREE'}</b></div>
        {o.wallet_used > 0 && <div className="srow green"><span>Wallet used</span><b>−{inr(o.wallet_used)}</b></div>}
        <div className="srow total"><span>Total</span><b>{inr(o.total)}</b></div>
      </div>
      <div className="card pad">
        <h3>Delivery address</h3>
        <p>{o.address.line1}{o.address.line2 ? ', ' + o.address.line2 : ''}, {o.address.city} - {o.address.pincode}</p>
        <h3>Timeline</h3>
        {o.events.map((e) => <div key={e.id} className="muted small">{dt(e.created_at)} — <b>{e.status.replace(/_/g, ' ')}</b> {e.note && `· ${e.note}`}</div>)}
      </div>
      {o.returns.length > 0 && <div className="card pad"><h3>Returns</h3>{o.returns.map((r) => <div key={r.id}>{r.reason} — <Badge status={r.status} /></div>)}</div>}
      {ret && (
        <div className="card pad">
          <h3>Return item</h3>
          <select className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
            <option value="quality">Quality issue</option><option value="damaged">Damaged</option><option value="missing">Missing product</option>
          </select>
          <div className="row"><button className="btn primary" onClick={() => act(`/orders/${o.id}/return`, { order_item_id: ret, reason }, 'Return requested')}>Submit</button><button className="btn" onClick={() => setRet(null)}>Cancel</button></div>
        </div>
      )}
      {cancellable && <button className="btn danger" onClick={() => act(`/orders/${o.id}/cancel`, {}, 'Order cancelled')}>Cancel order</button>}
    </div>
  );
}

export function AddressForm({ initial, onDone, onCancel }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [f, setF] = useState(initial || { label: 'Site', contact_name: user?.name || '', contact_phone: user?.phone || '', line1: '', line2: '', city: 'Nizamabad', state: 'Telangana', pincode: '', is_default: false });
  const [err, setErr] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const r = await dispatch(saveData({ url: initial ? `/account/addresses/${initial.id}` : '/account/addresses', body: f, method: initial ? 'put' : 'post' }));
    if (r.error) setErr(r.payload); else { dispatch(toast('Address saved', 'success')); onDone(); }
  };
  return (
    <form className="stack addrform" onSubmit={submit}>
      <div className="grid2">
        <input className="input" placeholder="Label (Home / Site)" value={f.label} onChange={set('label')} />
        <input className="input" placeholder="Contact name" value={f.contact_name || ''} onChange={set('contact_name')} />
        <input className="input" placeholder="Contact phone" value={f.contact_phone || ''} onChange={set('contact_phone')} />
        <input className="input" placeholder="Pincode" value={f.pincode} onChange={(e) => setF({ ...f, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })} required />
      </div>
      <input className="input" placeholder="Address line 1" value={f.line1} onChange={set('line1')} required />
      <input className="input" placeholder="Address line 2 / landmark" value={f.line2 || ''} onChange={set('line2')} />
      <div className="grid2"><input className="input" placeholder="City" value={f.city} onChange={set('city')} /><input className="input" placeholder="State" value={f.state} onChange={set('state')} /></div>
      <label className="radio"><input type="checkbox" checked={f.is_default} onChange={set('is_default')} /> Make default</label>
      <ErrorBox message={err} />
      <div className="row"><button className="btn primary">Save address</button>{onCancel && <button type="button" className="btn" onClick={onCancel}>Cancel</button>}</div>
    </form>
  );
}

export function Addresses() {
  const dispatch = useDispatch();
  const { data, loading, reload } = useData('addresses', '/account/addresses');
  const [edit, setEdit] = useState(null);
  if (loading && !data) return <Spinner />;
  const remove = async (id) => { await dispatch(removeData({ url: `/account/addresses/${id}` })); reload(); };
  return (
    <div className="stack">
      <div className="between"><h2>Saved Addresses</h2><button className="btn primary sm" onClick={() => setEdit({})}>+ Add address</button></div>
      {edit && <div className="card pad"><AddressForm initial={edit.id ? edit : undefined} onDone={() => { setEdit(null); reload(); }} onCancel={() => setEdit(null)} /></div>}
      {(data || []).map((a) => (
        <div key={a.id} className="card pad between">
          <div><b>{a.label}</b> {a.is_default && <span className="chip green">Default</span>}<br />{a.line1}{a.line2 ? ', ' + a.line2 : ''}, {a.city} - {a.pincode}</div>
          <div className="row"><button className="btn sm" onClick={() => setEdit(a)}>Edit</button><button className="btn sm danger" onClick={() => remove(a.id)}>Delete</button></div>
        </div>
      ))}
      {!data?.length && !edit && <Empty title="No saved addresses" />}
    </div>
  );
}

export function Wallet() {
  const { data, loading } = useData('wallet', '/account/wallet');
  if (loading && !data) return <Spinner />;
  return (
    <div className="stack">
      <div className="card pad walletcard"><small>Wallet balance</small><h1>{inr(data.balance)}</h1><small>Earn 1% cashback on every delivered order.</small></div>
      <div className="card pad">
        <h3>Transactions</h3>
        {data.transactions.length === 0 && <p className="muted">No transactions yet.</p>}
        {data.transactions.map((t) => (
          <div key={t.id} className="between srow"><span>{t.type.replace(/_/g, ' ')} <small className="muted">{dt(t.created_at)} {t.note}</small></span><b className={t.amount > 0 ? 'green' : ''}>{t.amount > 0 ? '+' : ''}{inr(t.amount)}</b></div>
        ))}
      </div>
    </div>
  );
}

export function Profile() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const save = async (e) => {
    e.preventDefault();
    try { await api.put('/account/profile', { name, email }); dispatch(fetchMe()); dispatch(toast('Profile updated', 'success')); } catch (er) { dispatch(toast(er.response?.data?.message || 'Failed', 'error')); }
  };
  return (
    <form className="card pad stack" onSubmit={save}>
      <h2>Profile</h2>
      <input className="input" value={user?.phone || ''} disabled />
      <input className="input" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <div className="row"><button className="btn primary">Save</button><button type="button" className="btn" onClick={() => nav('/account/orders')}>Back</button></div>
    </form>
  );
}
