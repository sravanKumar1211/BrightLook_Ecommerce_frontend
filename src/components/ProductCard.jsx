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

  return (
    <div className="card pcard">
      <Link to={`/products/${p.handle}`} className="pimg">
        {off > 0 && <span className="save">-{off}%</span>}
        {p.is_new && <span className="newtag">Newly Launched</span>}
        <Img src={p.image_url} alt={p.title} seed={p.id} />
      </Link>
      <div className="pbody">
        <Link to={`/products/${p.handle}`} className="ptitle">{p.title}</Link>
        <div className="price-row">
          <b className="price">{inr(p.price)}</b>
          {off > 0 && <span className="mrp">M.R.P.: <s>{inr(p.mrp)}</s></span>}
          <small className="gst">(Incl GST)</small>
        </div>
        {p.bulk_price && <div className="bulk">Bulk price {inr(p.bulk_price)}</div>}
        <div className="perks">
          <span className="perk green">Assured 1% cashback</span>
          <span className="perk">Free Delivery on ₹1000+</span>
        </div>
        <div className="chips">
          {p.spec_tag && <span className="chip">{p.spec_tag}</span>}
          {p.sold_label && <span className="chip">{p.sold_label}</span>}
          {multi && <span className="chip opt">{p.variant_count} Options</span>}
        </div>
        <div className="pact">
          {!p.in_stock ? (
            <button className="btn full" disabled>Sold Out</button>
          ) : multi ? (
            <Link to={`/products/${p.handle}`} className="btn outline full">View Options</Link>
          ) : inCart ? (
            <div className="stepper">
              <button onClick={() => dispatch(setQty({ variant_id: p.variant_id, qty: inCart.qty - 1 }))}>−</button>
              <span>{inCart.qty}</span>
              <button onClick={() => dispatch(setQty({ variant_id: p.variant_id, qty: inCart.qty + 1 }))}>+</button>
            </div>
          ) : (
            <button className="btn primary full" onClick={add}>Add to Cart</button>
          )}
        </div>
      </div>
    </div>
  );
}
