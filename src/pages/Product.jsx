import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useData } from '../store/hooks';
import { addItem } from '../store/cartSlice';
import { toast } from '../store/uiSlice';
import { inr, pct } from '../utils/format';
import { Img, Spinner, ErrorBox } from '../components/common';
import { imgUrl } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function Product() {
  const { handle } = useParams();
  const dispatch = useDispatch();
  const nav = useNavigate();
  const { data: p, loading, error } = useData('product', `/products/${handle}`);
  const [sel, setSel] = useState({});
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('highlights');
  const [img, setImg] = useState(0);

  useEffect(() => {
    if (p) {
      setSel(p.variants[0]?.option_values || {});
      setQty(1); setImg(0);
      document.title = p.seo_title || p.title;
    }
  }, [p]);

  const variant = useMemo(() => {
    if (!p) return null;
    return p.variants.find((v) => Object.entries(sel).every(([k, val]) => v.option_values[k] === val)) || p.variants[0];
  }, [p, sel]);

  if (error) return <div className="container"><ErrorBox message={error} /></div>;
  if (loading || !p || p.handle !== handle) return <Spinner />;

  const bulkApplied = [...(variant.bulk_prices || [])].reverse().find((b) => qty >= b.min_qty);
  const unit = bulkApplied ? bulkApplied.price : variant.price;
  const off = pct(variant.mrp, variant.price);
  const inStock = variant.stock > 0;
  const options = p.options || [];

  // which option values exist given the other current selections
  const available = (name, value) => p.variants.some((v) => v.option_values[name] === value && Object.entries(sel).every(([k, val]) => k === name || v.option_values[k] === val));

  const cartPayload = () => ({
    variant_id: variant.id, qty, title: p.title, variant_title: variant.title, price: unit, mrp: variant.mrp,
    image_url: p.images[0]?.url || variant.image_url, handle: p.handle,
  });
  const add = () => { dispatch(addItem(cartPayload())); dispatch(toast('Added to cart', 'success')); };
  const buy = () => { dispatch(addItem(cartPayload())); nav('/cart'); };
  const cat = p.categories[0];

  return (
    <div className="container">
      <div className="crumbs">
        <Link to="/">Home</Link>
        {cat?.parent_name && <> / <span>{cat.parent_name}</span></>}
        {cat && <> / <Link to={`/collections/${cat.slug}`}>{cat.name}</Link></>} / <b>{p.title}</b>
      </div>
      <div className="pdp">
        <div className="gallery">
          <div className="bigimg"><Img src={(p.images[img] || {}).url || variant.image_url} alt={p.title} seed={p.id} size={260} /></div>
          {p.images.length > 1 && <div className="thumbs">{p.images.map((im, i) => <button key={im.id} className={i === img ? 'on' : ''} onClick={() => setImg(i)}><img src={imgUrl(im.url)} alt="" /></button>)}</div>}
        </div>
        <div className="info">
          {off > 0 && <span className="save">{off}% OFF</span>}
          <h1>{p.title}</h1>
          {p.brand && <div className="brandline">Brand: <Link to={`/search?q=${encodeURIComponent(p.brand)}`}>{p.brand}</Link></div>}
          <div className="trust"><span>🚚 Free Delivery <small>on orders above ₹1000</small></span><span>⚡ 60 Mins</span><span>💵 Pay on Delivery</span></div>
          <div className="price-row big">
            <b className="price">{inr(unit)}</b>
            {variant.mrp > unit && <s className="mrp">{inr(variant.mrp)}</s>}
            <small className="gst">Incl GST · Shipping calculated at checkout.</small>
          </div>

          {variant.bulk_prices.length > 0 ? (
            <div className="bulk-box">
              <b>Unlock Bulk Prices</b>
              <table><thead><tr><th>Quantity</th><th>Price / unit</th></tr></thead>
                <tbody>{variant.bulk_prices.map((b) => <tr key={b.min_qty}><td>{b.min_qty}+</td><td>{inr(b.price)}</td></tr>)}</tbody></table>
            </div>
          ) : <div className="muted small">No bulk prices available right now.</div>}

          {options.map((o) => (
            <div key={o.name} className="opt-group">
              <div className="opt-name">{o.name}</div>
              <div className="opt-vals">
                {o.values.map((val) => (
                  <button key={val} className={`optbtn ${sel[o.name] === val ? 'on' : ''}`} disabled={!available(o.name, val)} onClick={() => setSel({ ...sel, [o.name]: val })}>{val}</button>
                ))}
              </div>
            </div>
          ))}

          <div className="muted small">SKU: {variant.sku}</div>
        </div>
        <aside className="buybox">
          <div className="price-row big">
            <b className="price">{inr(unit)}</b>
            {variant.mrp > unit && <s className="mrp">{inr(variant.mrp)}</s>}
          </div>
          <small className="gst">Incl GST · Shipping calculated at checkout.</small>
          <div className="green" style={{ fontWeight: 500 }}>{inStock ? 'In stock' : 'Currently unavailable'}</div>
          <div className="small muted">FREE delivery on orders above ₹10,000 · 60-min delivery · Pay on delivery</div>
          <div className="buyrow">
            <div className="stepper lg">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <input value={qty} onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))} />
              <button onClick={() => setQty(qty + 1)}>+</button>
            </div>
            <button className="btn primary grow" disabled={!inStock} onClick={add}>{inStock ? 'Add To Cart' : 'Sold Out'}</button>
            <button className="btn dark" disabled={!inStock} onClick={buy}>Buy Now</button>
          </div>
          {inStock && variant.stock < 20 && <div className="warn small">Only {variant.stock} left in stock</div>}
        </aside>
      </div>

      <div className="tabs">
        {[['highlights', 'Product Highlights'], ['description', 'Product Description'], ['specs', 'Specifications'], ['faqs', 'FAQs'], ['returns', 'Returns & Exchange Policy']].map(([k, l]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      <div className="tabpane card">
        {tab === 'highlights' && <ul>{(p.highlights || []).map((h) => <li key={h}>{h}</li>)}</ul>}
        {tab === 'description' && <p>{p.description}</p>}
        {tab === 'specs' && <table className="spec"><tbody>{Object.entries(p.specs || {}).map(([k, v]) => <tr key={k}><th>{k}</th><td>{String(v)}</td></tr>)}</tbody></table>}
        {tab === 'faqs' && (p.faqs || []).map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        {tab === 'returns' && <p>Returns are accepted within 24 hours of delivery for quality issues, damaged or missing items, if the product is unopened and unused. <Link to="/policies/refund-policy">Read full policy</Link></p>}
      </div>

      {p.related.length > 0 && (
        <section>
          <div className="sec-h"><h2>You may also like</h2></div>
          <div className="grid">{p.related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
