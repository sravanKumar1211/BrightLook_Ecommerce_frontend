import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { priceCart, setQty, removeItem, setCoupon, setUseWallet, setPincode, checkPincode } from '../store/cartSlice';
import { openPin } from '../store/uiSlice';
import { inr } from '../utils/format';
import { Img, Empty } from '../components/common';

/** Price summary reused by Cart and Checkout */
export function Summary({ priced, showWallet }) {
  if (!priced) return null;
  return (
    <div className="summary">
      <div className="srow"><span>Subtotal</span><b>{inr(priced.subtotal)}</b></div>
      {priced.discount > 0 && <div className="srow green"><span>Coupon ({priced.coupon})</span><b>− {inr(priced.discount)}</b></div>}
      <div className="srow"><span>Delivery</span><b>{priced.delivery_fee ? inr(priced.delivery_fee) : 'FREE'}</b></div>
      {showWallet && priced.wallet_used > 0 && <div className="srow green"><span>Wallet</span><b>− {inr(priced.wallet_used)}</b></div>}
      <div className="srow total"><span>To pay</span><b>{inr(showWallet ? priced.payable : priced.total)}</b></div>
      <div className="muted small">Incl. GST {inr(priced.tax)} · You earn {inr(priced.cashback)} cashback</div>
    </div>
  );
}

export default function Cart() {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const { items, priced, coupon, service, pincode, pinError } = useSelector((s) => s.cart);
  const { user } = useSelector((s) => s.auth);
  const [code, setCode] = useState(coupon);
  const sig = JSON.stringify([items.map((i) => [i.variant_id, i.qty]), coupon, pincode]);

  useEffect(() => { if (items.length) dispatch(priceCart()); else dispatch({ type: 'cart/clearCart' }); /* eslint-disable-next-line */ }, [sig]);
  useEffect(() => { if (pincode && !service) dispatch(checkPincode(pincode)); /* eslint-disable-next-line */ }, []);

  if (!items.length) return <div className="container"><Empty title="Your cart is empty"><Link to="/" className="btn primary">Continue shopping</Link></Empty></div>;

  const lineFor = (id) => priced?.lines.find((l) => l.variant_id === id);
  const warn = priced?.warnings || [];
  const blocked = warn.length > 0 || !priced || (service === null && false);

  return (
    <div className="container">
      <h1>Shopping Cart</h1>
      <div className="cartgrid">
        <div>
          {items.map((i) => {
            const l = lineFor(i.variant_id);
            const price = l ? l.unit_price : i.price;
            return (
              <div className="card cline" key={i.variant_id}>
                <div className="cimg"><Img src={i.image_url} alt={i.title} seed={i.variant_id} size={70} /></div>
                <div className="cinfo">
                  <Link to={`/products/${i.handle}`}><b>{i.title}</b></Link>
                  {(l?.variant_title || i.variant_title) && <div className="muted small">{l?.variant_title || i.variant_title}</div>}
                  <div>{inr(price)} {l?.is_bulk_price && <span className="chip green">Bulk price applied</span>}</div>
                  {l && !l.in_stock && <div className="alert error sm">{l.available > 0 ? `Only ${l.available} available` : 'Out of stock'}</div>}
                </div>
                <div className="stepper">
                  <button onClick={() => dispatch(setQty({ variant_id: i.variant_id, qty: i.qty - 1 }))}>−</button>
                  <span>{i.qty}</span>
                  <button onClick={() => dispatch(setQty({ variant_id: i.variant_id, qty: i.qty + 1 }))}>+</button>
                </div>
                <b className="ltotal">{inr(price * i.qty)}</b>
                <button className="x" onClick={() => dispatch(removeItem(i.variant_id))}>×</button>
              </div>
            );
          })}
        </div>
        <aside className="card side">
          <h3>Order Summary</h3>
          <div className="pinline">
            {service ? <span>📍 {service.pincode} · {service.area} · <b>{service.eta_minutes} min</b></span> : <span className="warn">Select delivery pincode</span>}
            <button className="link" onClick={() => dispatch(openPin(true))}>Change</button>
          </div>
          {pinError && <div className="alert error sm">{pinError}</div>}
          <div className="couponrow">
            <input className="input" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
            <button className="btn sm" onClick={() => dispatch(setCoupon(code))}>Apply</button>
          </div>
          {priced?.coupon_error && <div className="alert error sm">{priced.coupon_error}</div>}
          {priced?.coupon && <div className="alert ok sm">Coupon {priced.coupon} applied <button className="link" onClick={() => { setCode(''); dispatch(setCoupon('')); }}>Remove</button></div>}
          <Summary priced={priced} />
          {warn.map((w) => <div key={w.message} className="alert error sm">{w.message}</div>)}
          <button className="btn primary full" disabled={blocked} onClick={() => nav(user ? '/checkout' : '/login?next=/checkout')}>
            {user ? 'Proceed to Checkout' : 'Login to Checkout'}
          </button>
          <div className="muted small center">Free delivery above ₹10,000 · 60-min delivery · Pay on delivery available</div>
        </aside>
      </div>
    </div>
  );
}
