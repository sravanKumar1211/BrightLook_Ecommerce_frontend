import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addItem, setQty } from '../store/cartSlice';
import { toast } from '../store/uiSlice';
import { inr, pct } from '../utils/format';
import { Img } from './common';

export default function ProductCard({ p }) {
  const dispatch = useDispatch();
  const inCart = useSelector((s) => s.cart.items.find((i) => i.variant_id === p.variant_id));
  const off = pct(p.mrp, p.price);
  const multi = p.variant_count > 1;

  const add = () => {
    dispatch(addItem({ variant_id: p.variant_id, qty: 1, title: p.title, variant_title: null, price: p.price, mrp: p.mrp, image_url: p.image_url, handle: p.handle }));
    dispatch(toast('Added to cart', 'success'));
  };

  let action;
  if (!p.in_stock) action = <button className="hp-add off" disabled>Sold out</button>;
  else if (multi) action = <Link to={`/products/${p.handle}`} className="hp-add">Add<small>{p.variant_count} options</small></Link>;
  else if (inCart) {
    action = (
      <div className="hp-step">
        <button aria-label="Decrease" onClick={() => dispatch(setQty({ variant_id: p.variant_id, qty: inCart.qty - 1 }))}>−</button>
        <span>{inCart.qty}</span>
        <button aria-label="Increase" onClick={() => dispatch(setQty({ variant_id: p.variant_id, qty: inCart.qty + 1 }))}>+</button>
      </div>
    );
  } else action = <button className="hp-add" onClick={add}>Add</button>;

  return (
    <div className="hp-card">
      <div className="hp-img">
        <Link to={`/products/${p.handle}`} aria-label={p.title}><Img src={p.image_url} alt={p.title} seed={p.id} /></Link>
        {p.is_new && <span className="hp-new">New</span>}
        <div className="hp-act">{action}</div>
      </div>
      <Link to={`/products/${p.handle}`} className="hp-meta">
        <span className="hp-price"><b>{inr(p.price)}</b>{off > 0 && <s>{inr(p.mrp)}</s>}</span>
        {off > 0 && <span className="hp-off">{off}% off</span>}
        {p.bulk_price && <span className="hp-bulk">Bulk price {inr(p.bulk_price)}</span>}
        {p.brand && <span className="hp-brand">{p.brand}</span>}
        <span className="hp-title">{p.title}</span>
      </Link>
    </div>
  );
}
