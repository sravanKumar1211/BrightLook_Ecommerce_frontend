import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useData } from '../store/hooks';
import { saveData } from '../store/dataSlice';
import { toast } from '../store/uiSlice';
import { inr } from '../utils/format';
import { Spinner, ErrorBox } from '../components/common';
import ProductCard from '../components/ProductCard';

const Text = ({ text }) => (text || '').split('\n\n').map((p, i) => <p key={i} style={{ whiteSpace: 'pre-line' }}>{p}</p>);

export function StaticPage({ kind }) {
  const { slug } = useParams();
  const { data, loading, error } = useData('page', `/pages/${slug}`);
  if (error) return <div className="container"><ErrorBox message={error} /></div>;
  if (loading || !data || data.slug !== slug) return <Spinner />;
  return (
    <div className="container narrow">
      <div className="crumbs"><Link to="/">Home</Link> / <b>{data.title}</b></div>
      <div className="card pad prose">
        <h1>{data.title}</h1>
        <Text text={data.body} />
        {slug === 'contact' && <ContactForm />}
      </div>
    </div>
  );
}

function ContactForm() {
  const dispatch = useDispatch();
  const [f, setF] = useState({ name: '', contact: '', subject: '', message: '' });
  const submit = async (e) => {
    e.preventDefault();
    const r = await dispatch(saveData({ url: '/support', body: f }));
    dispatch(toast(r.error ? r.payload : 'Thanks! We will get back to you shortly.', r.error ? 'error' : 'success'));
    if (!r.error) setF({ name: '', contact: '', subject: '', message: '' });
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="stack" onSubmit={submit}>
      <h3>Send us a message</h3>
      <input className="input" placeholder="Name" value={f.name} onChange={set('name')} required />
      <input className="input" placeholder="Phone or email" value={f.contact} onChange={set('contact')} required />
      <input className="input" placeholder="Subject" value={f.subject} onChange={set('subject')} required />
      <textarea className="input" rows="4" placeholder="Message" value={f.message} onChange={set('message')} required />
      <button className="btn primary">Send</button>
    </form>
  );
}

export function Faq() {
  const { data, loading } = useData('faqs', '/faqs');
  const [q, setQ] = useState('');
  if (loading && !data) return <Spinner />;
  const topics = [...new Set(data.map((f) => f.topic))];
  return (
    <div className="container narrow">
      <h1>Frequently Asked Questions</h1>
      <p className="muted">Instant answers about Bright Look Homes's 60-minute construction materials delivery.</p>
      <input className="input" placeholder="🔍 Search questions" value={q} onChange={(e) => setQ(e.target.value)} />
      {topics.map((t) => {
        const items = data.filter((f) => f.topic === t && (!q || (f.question + f.answer).toLowerCase().includes(q.toLowerCase())));
        if (!items.length) return null;
        return (
          <section key={t} className="card pad">
            <h3>{t}</h3>
            {items.map((f) => <details key={f.id}><summary>{f.question}</summary><p>{f.answer}</p></details>)}
          </section>
        );
      })}
    </div>
  );
}

export function KnowledgeHub() {
  const { data, loading } = useData('articles', '/articles');
  const [cat, setCat] = useState('All');
  if (loading && !data) return <Spinner />;
  const cats = ['All', ...new Set(data.map((a) => a.category))];
  return (
    <div className="container">
      <h1>Bright Look Homes Knowledge Hub</h1>
      <p className="muted">Construction & interiors guides for Indian homes, priced for Nizamabad.</p>
      <div className="subcats">{cats.map((c) => <button key={c} className={`chip big ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}</div>
      <div className="grid3">
        {data.filter((a) => cat === 'All' || a.category === cat).map((a) => (
          <Link key={a.id} to={`/knowledge-hub/${a.slug}`} className="card pad article">
            <small className="chip">{a.category}</small>
            <h3>{a.title}</h3>
            <p className="muted">{a.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function Article() {
  const { slug } = useParams();
  const { data, loading, error } = useData('article', `/articles/${slug}`);
  if (error) return <div className="container"><ErrorBox message={error} /></div>;
  if (loading || !data || data.slug !== slug) return <Spinner />;
  return (
    <div className="container narrow">
      <div className="crumbs"><Link to="/knowledge-hub">Knowledge Hub</Link> / <b>{data.title}</b></div>
      <article className="card pad prose"><small className="chip">{data.category}</small><h1>{data.title}</h1><Text text={data.body} /></article>
    </div>
  );
}

export function PriceLists() {
  const { data, loading } = useData('pricelists', '/price-lists');
  if (loading && !data) return <Spinner />;
  const groups = [...new Set(data.map((d) => d.group_name))];
  return (
    <div className="container">
      <h1>Construction Material Price Lists</h1>
      <p className="muted">Live prices from our catalog, updated daily.</p>
      {groups.map((g) => (
        <section key={g} className="card pad">
          <h3>{g}</h3>
          <div className="linklist">{data.filter((d) => d.group_name === g).map((d) => <Link key={d.id} to={`/price-lists/${d.slug}`}>{d.title}</Link>)}</div>
        </section>
      ))}
    </div>
  );
}

export function PriceListDetail() {
  const { slug } = useParams();
  const { data, loading, error } = useData('pricelist', `/price-lists/${slug}`);
  if (error) return <div className="container"><ErrorBox message={error} /></div>;
  if (loading || !data || data.slug !== slug) return <Spinner />;
  return (
    <div className="container">
      <div className="crumbs"><Link to="/price-lists">Price Lists</Link> / <b>{data.title}</b></div>
      <h1>{data.title}</h1>
      <div className="card pad" style={{ overflowX: 'auto' }}>
        <table className="tbl">
          <thead><tr><th>Product</th><th>Brand</th><th>MRP</th><th>Price (incl. GST)</th></tr></thead>
          <tbody>{data.products.map((p) => <tr key={p.id}><td><Link to={`/products/${p.handle}`}>{p.title}</Link></td><td>{p.brand}</td><td>{inr(p.mrp)}</td><td><b>{inr(p.price)}</b></td></tr>)}</tbody>
        </table>
      </div>
      <h3>Shop these products</h3>
      <div className="grid">{data.products.slice(0, 8).map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </div>
  );
}

export function ShopByCategory() {
  const { data, loading } = useData('categories', '/categories');
  if (loading && !data) return <Spinner />;
  return (
    <div className="container">
      <h1>Shop by Category</h1>
      {data.map((g) => (
        <section key={g.id} className="card pad">
          <h3>{g.icon} {g.name}</h3>
          <div className="linklist">{g.children.map((c) => <Link key={c.id} to={`/collections/${c.slug}`}>{c.icon} {c.name}</Link>)}</div>
        </section>
      ))}
    </div>
  );
}

export function Calculator() {
  const dispatch = useDispatch();
  const { data: opts } = useData('calcopts', '/calculator/options');
  const [state, setState] = useState('Telangana');
  const [city, setCity] = useState('Nizamabad');
  const [area, setArea] = useState('1200');
  const [unit, setUnit] = useState('sqft');
  const [res, setRes] = useState(null);
  const [err, setErr] = useState(null);
  const states = [...new Set((opts || []).map((o) => o.state))];
  const cities = (opts || []).filter((o) => o.state === state).map((o) => o.city);

  const calc = async (e) => {
    e.preventDefault();
    setErr(null);
    const r = await dispatch(saveData({ url: '/calculator/estimate', body: { state, city, area, unit } }));
    if (r.error) { setErr(r.payload); setRes(null); } else setRes(r.payload);
  };
  return (
    <div className="container narrow">
      <h1>Home Construction Cost Calculator</h1>
      <p className="muted">Estimate your full build cost — cement, tiles, paint, electrical and more — then order materials in 60 minutes.</p>
      <form className="card pad stack" onSubmit={calc}>
        <div className="grid2">
          <label>State<select className="input" value={state} onChange={(e) => { setState(e.target.value); setCity((opts.find((o) => o.state === e.target.value) || {}).city || ''); }}>{states.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label>City<select className="input" value={city} onChange={(e) => setCity(e.target.value)}>{cities.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>Plot Area<input className="input" type="number" min="1" value={area} onChange={(e) => setArea(e.target.value)} /></label>
          <label>Unit<select className="input" value={unit} onChange={(e) => setUnit(e.target.value)}><option value="sqft">Sq.Feet</option><option value="sqm">Sq.Meter</option></select></label>
        </div>
        <ErrorBox message={err} />
        <button className="btn primary">Calc</button>
      </form>
      {res && (
        <div className="card pad">
          <h3>Estimated cost for {res.built_up_sqft} sq ft</h3>
          <table className="tbl"><thead><tr><th>Item</th><th>Rate / sq ft</th><th>Amount</th></tr></thead>
            <tbody>{res.items.map((i) => <tr key={i.item}><td style={{ textTransform: 'capitalize' }}>{i.item.replace(/_/g, ' ')}</td><td>{inr(i.rate_per_sqft)}</td><td>{inr(i.amount)}</td></tr>)}
              <tr className="total"><td><b>Total</b></td><td>{inr(res.per_sqft)}</td><td><b>{inr(res.total)}</b></td></tr></tbody></table>
          <Link to="/collections/cement" className="btn primary">Order materials now →</Link>
        </div>
      )}
    </div>
  );
}

export const NotFound = () => (
  <div className="container narrow center"><h1>404</h1><p>We couldn't find that page.</p><Link to="/" className="btn primary">Go home</Link></div>
);
