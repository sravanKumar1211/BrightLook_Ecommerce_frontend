import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { priceCart, clearCart, setUseWallet, setPincode, checkPincode } from '../store/cartSlice';
import { saveData } from '../store/dataSlice';
import { toast } from '../store/uiSlice';
import { useData } from '../store/hooks';
import { Summary } from './Cart';
import { ErrorBox, Spinner } from '../components/common';
import { AddressForm } from './Account';

export default function Checkout() {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const placedRef = useRef(false);
  const { items, priced, useWallet, coupon } = useSelector((s) => s.cart);
  const { data: addresses, loading, reload } = useData('addresses', '/account/addresses');
  const [addrId, setAddrId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [pay, setPay] = useState('cod');
  const [dtype, setDtype] = useState('asap');
  const [slot, setSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const addr = (addresses || []).find((a) => a.id === addrId) || (addresses || []).find((a) => a.is_default) || (addresses || [])[0];

  useEffect(() => {
    if (addr) { dispatch(setPincode(addr.pincode)); dispatch(checkPincode(addr.pincode)); }
    // eslint-disable-next-line
  }, [addr?.id]);
  useEffect(() => { if (items.length && addr) dispatch(priceCart()); /* eslint-disable-next-line */ }, [addr?.id, useWallet, coupon, items.length]);

  if (!items.length && !placedRef.current) { nav('/cart'); return null; }
  if (!items.length) return <Spinner />;
  if (loading && !addresses) return <Spinner />;

  const place = async () => {
    setBusy(true); setErr(null);
    const r = await dispatch(saveData({
      url: '/orders',
      body: {
        items: items.map((i) => ({ variant_id: i.variant_id, qty: i.qty })), address_id: addr.id, coupon_code: coupon || undefined, use_wallet: useWallet,
        payment_method: pay, delivery_type: dtype, slot_start: dtype === 'scheduled' ? slot : undefined, notes,
      },
    }));
    setBusy(false);
    if (r.error) { setErr(r.payload); return; }
    placedRef.current = true;
    dispatch(clearCart());
    dispatch(toast('Order placed successfully!', 'success'));
    nav(`/account/orders/${r.payload.id}`, { replace: true });
  };

  const unserviceable = priced && priced.service && !priced.service.serviceable;
  const canPlace = addr && priced && !priced.warnings.length && !unserviceable && !(dtype === 'scheduled' && !slot);

  return (
    <div className="container">
      <h1>Checkout</h1>
      <div className="cartgrid">
        <div className="stack">
          <section className="card pad">
            <h3>1. Delivery address</h3>
            {(addresses || []).map((a) => (
              <label key={a.id} className={`addr ${addr?.id === a.id ? 'on' : ''}`}>
                <input type="radio" checked={addr?.id === a.id} onChange={() => setAddrId(a.id)} />
                <div><b>{a.label}</b> · {a.contact_name} {a.contact_phone}<br />{a.line1}{a.line2 ? ', ' + a.line2 : ''}, {a.city} - {a.pincode}</div>
              </label>
            ))}
            {adding ? <AddressForm onDone={() => { setAdding(false); reload(); }} onCancel={() => setAdding(false)} /> : <button className="btn outline sm" onClick={() => setAdding(true)}>+ Add new address</button>}
            {unserviceable && <div className="alert error">We don't deliver to {addr.pincode} yet. Please choose another address.</div>}
          </section>

          <section className="card pad">
            <h3>2. Delivery time</h3>
            <label className="radio"><input type="radio" checked={dtype === 'asap'} onChange={() => setDtype('asap')} /> ASAP — within {priced?.service?.eta_minutes || 60}-120 minutes</label>
            <label className="radio"><input type="radio" checked={dtype === 'scheduled'} onChange={() => setDtype('scheduled')} /> Schedule a 2-hour slot</label>
            {dtype === 'scheduled' && <input className="input" type="datetime-local" value={slot} onChange={(e) => setSlot(e.target.value)} />}
            <label className="radio"><input type="radio" checked={dtype === 'next_day'} onChange={() => setDtype('next_day')} /> Next-day delivery</label>
            <small className="muted">Orders placed outside 8:00 AM – 8:00 PM are delivered the next business day.</small>
          </section>

          <section className="card pad">
            <h3>3. Payment</h3>
            <label className="radio"><input type="radio" checked={pay === 'cod'} onChange={() => setPay('cod')} /> Pay on Delivery (Cash / UPI)</label>
            <label className="radio"><input type="radio" checked={pay === 'online'} onChange={() => setPay('online')} /> Pay online — Card / UPI / Net banking <small className="muted">(demo gateway)</small></label>
            {priced?.wallet_balance > 0 && (
              <label className="radio"><input type="checkbox" checked={useWallet} onChange={(e) => dispatch(setUseWallet(e.target.checked))} /> Use wallet balance (₹{priced.wallet_balance})</label>
            )}
            <textarea className="input" placeholder="Delivery notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </section>
        </div>

        <aside className="card side">
          <h3>Order Summary</h3>
          {priced?.lines.map((l) => <div key={l.variant_id} className="srow small"><span>{l.title} × {l.qty}</span><span>₹{l.line_total}</span></div>)}
          <Summary priced={priced} showWallet />
          <ErrorBox message={err} />
          {priced?.warnings.map((w) => <div key={w.message} className="alert error sm">{w.message}</div>)}
          <button className="btn primary full" disabled={!canPlace || busy} onClick={place}>{busy ? 'Placing…' : `Place Order · ₹${priced?.payable ?? ''}`}</button>
          <Link to="/cart" className="center small">← Back to cart</Link>
        </aside>
      </div>
    </div>
  );
}
