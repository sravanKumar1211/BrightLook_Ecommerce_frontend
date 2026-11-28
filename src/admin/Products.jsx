import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useData } from '../store/hooks';
import { saveData, removeData } from '../store/dataSlice';
import { toast } from '../store/uiSlice';
import { inr } from '../utils/format';
import { Spinner, ErrorBox, Badge, Pager } from '../components/common';

export function Products() {
  const dispatch = useDispatch();
  const [f, setF] = useState({ q: '', status: '', category: '', page: 1 });
  const { data, loading, error, reload } = useData('a-prod', '/admin/products', f);
  const { data: lk } = useData('lookups', '/admin/lookups');
  const archive = async (p) => {
    if (!window.confirm(`Archive "${p.title}"? It will be hidden from the store.`)) return;
    const r = await dispatch(removeData({ url: `/admin/products/${p.id}` }));
    dispatch(toast(r.error ? r.payload : 'Archived', r.error ? 'error' : 'success'));
    if (!r.error) reload();
  };
  return (
    <div className="stack">
      <div className="between pagehead"><h1>Products</h1><Link to="/admin/products/new" className="btn primary">+ New product</Link></div>
      <div className="row wrap">
        <input className="input" placeholder="Search title / handle / SKU" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value, page: 1 })} />
        <select className="input" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value, page: 1 })}><option value="">All status</option><option>active</option><option>draft</option><option>archived</option></select>
        <select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value, page: 1 })}><option value="">All categories</option>{(lk?.categories || []).filter((c) => c.parent_id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </div>
      <ErrorBox message={error} />
      <div className="card tablewrap">
        {loading && !data ? <Spinner /> : (
          <table className="tbl">
            <thead><tr><th>Product</th><th>Brand</th><th>Categories</th><th>From</th><th>Variants</th><th>Stock</th><th>Status</th><th /></tr></thead>
            <tbody>{data.rows.map((p) => (
              <tr key={p.id}>
                <td><Link to={`/admin/products/${p.id}`}>{p.title}</Link>{p.is_deal && <span className="chip green"> deal</span>}{p.is_new && <span className="chip"> new</span>}</td>
                <td>{p.brand}</td><td className="small">{p.categories}</td><td>{inr(p.price)}</td><td>{p.variants}</td><td className={p.stock < 20 ? 'red' : ''}>{p.stock}</td><td><Badge status={p.status} /></td>
                <td className="actions"><Link to={`/admin/products/${p.id}`} className="btn sm">Edit</Link><button className="btn sm danger" onClick={() => archive(p)}>Archive</button></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
      {data && <Pager page={data.page} limit={data.limit} total={data.total} onChange={(p) => setF({ ...f, page: p })} />}
    </div>
  );
}

const blank = {
  title: '', handle: '', brand_id: '', description: '', status: 'active', spec_tag: '', sold_label: '', is_new: false, is_deal: false,
  highlights: [], specs: {}, faqs: [], options: [], attributes: {}, tags: [], category_ids: [], images: [], seo_title: '', seo_description: '',
  variants: [{ sku: '', title: '', option_values: {}, mrp: '', price: '', gst_rate: 18, pack_size: '', bulk_prices: [] }],
};

const kvToText = (o) => Object.entries(o || {}).map(([k, v]) => `${k}: ${v}`).join('\n');
const textToKv = (t) => Object.fromEntries(t.split('\n').map((l) => l.split(/:(.+)/)).filter((p) => p[0].trim() && p[1]).map((p) => [p[0].trim(), p[1].trim()]));

export function ProductForm() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const nav = useNavigate();
  const isNew = !id;
  const { data, loading, error } = useData('a-prod1', `/admin/products/${id}`, undefined, !isNew);
  const { data: lk } = useData('lookups', '/admin/lookups');
  const [p, setP] = useState(blank);
  const [txt, setTxt] = useState({ highlights: '', specs: '', attributes: '', tags: '', images: '', options: '' });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const src = isNew ? blank : data;
    if (!src || (!isNew && String(src.id) !== String(id))) return;
    setP(src);
    setTxt({
      highlights: (src.highlights || []).join('\n'), specs: kvToText(src.specs), attributes: kvToText(src.attributes), tags: (src.tags || []).join(', '),
      images: (src.images || []).join('\n'), options: (src.options || []).map((o) => `${o.name}: ${o.values.join(', ')}`).join('\n'),
    });
  }, [data, isNew, id]);

  if (!isNew && (loading || !data)) return error ? <ErrorBox message={error} /> : <Spinner />;
  const set = (k) => (e) => setP({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const setV = (i, patch) => setP({ ...p, variants: p.variants.map((v, j) => (j === i ? { ...v, ...patch } : v)) });
  const optionDefs = () => txt.options.split('\n').map((l) => l.split(/:(.+)/)).filter((x) => x[0].trim() && x[1]).map((x) => ({ name: x[0].trim(), values: x[1].split(',').map((s) => s.trim()).filter(Boolean) }));
  const toggleCat = (cid) => setP({ ...p, category_ids: p.category_ids.includes(cid) ? p.category_ids.filter((c) => c !== cid) : [...p.category_ids, cid] });

  const generate = () => {
    const defs = optionDefs();
    if (!defs.length) return dispatch(toast('Add options first (e.g. "Size: 1 Sqmm, 2 Sqmm")', 'error'));
    const combos = defs.reduce((acc, o) => acc.flatMap((a) => o.values.map((v) => ({ ...a, [o.name]: v }))), [{}]);
    const base = p.variants[0] || {};
    setP({
      ...p,
      variants: combos.map((c, i) => {
        const existing = p.variants.find((v) => JSON.stringify(v.option_values) === JSON.stringify(c));
        return existing || { sku: `${(p.handle || p.title || 'SKU').toUpperCase().replace(/[^A-Z0-9]+/g, '-').slice(0, 12)}-${Date.now().toString(36).slice(-3)}${i}`, title: Object.values(c).join(' / '), option_values: c, mrp: base.mrp || '', price: base.price || '', gst_rate: base.gst_rate || 18, pack_size: '', bulk_prices: [] };
      }),
    });
  };

  const save = async (e) => {
    e.preventDefault();
    setErr(null); setBusy(true);
    const body = {
      ...p,
      brand_id: p.brand_id ? Number(p.brand_id) : null,
      highlights: txt.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
      specs: textToKv(txt.specs), attributes: textToKv(txt.attributes), options: optionDefs(),
      tags: txt.tags.split(',').map((s) => s.trim()).filter(Boolean),
      images: txt.images.split('\n').map((s) => s.trim()).filter(Boolean),
      variants: p.variants.map((v) => ({ ...v, mrp: Number(v.mrp || v.price), price: Number(v.price), gst_rate: Number(v.gst_rate || 18), bulk_prices: (v.bulk_prices || []).map((b) => ({ min_qty: Number(b.min_qty), price: Number(b.price) })) })),
    };
    const r = await dispatch(saveData({ url: isNew ? '/admin/products' : `/admin/products/${id}`, body, method: isNew ? 'post' : 'put' }));
    setBusy(false);
    if (r.error) { setErr(r.payload); window.scrollTo(0, 0); return; }
    dispatch(toast('Product saved', 'success'));
    nav('/admin/products');
  };

  const optNames = optionDefs().map((o) => o.name);

  return (
    <form className="stack" onSubmit={save}>
      <div className="between pagehead"><h1>{isNew ? 'New product' : 'Edit product'}</h1><div className="row"><Link to="/admin/products" className="btn">Cancel</Link><button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button></div></div>
      <ErrorBox message={err} />
      <div className="two">
        <div className="card pad stack">
          <h3>Basic</h3>
          <label><span className="lbl">Title *</span><input className="input" value={p.title} onChange={set('title')} required /></label>
          <label><span className="lbl">URL handle (auto from title if empty)</span><input className="input" value={p.handle} onChange={set('handle')} /></label>
          <label><span className="lbl">Brand</span><select className="input" value={p.brand_id || ''} onChange={set('brand_id')}><option value="">—</option>{(lk?.brands || []).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
          <label><span className="lbl">Description</span><textarea className="input" rows="4" value={p.description || ''} onChange={set('description')} /></label>
          <div className="grid2">
            <label><span className="lbl">Card key-spec chip</span><input className="input" value={p.spec_tag || ''} onChange={set('spec_tag')} /></label>
            <label><span className="lbl">Social proof (e.g. 2.0 Lakh+ sold)</span><input className="input" value={p.sold_label || ''} onChange={set('sold_label')} /></label>
            <label><span className="lbl">Status</span><select className="input" value={p.status} onChange={set('status')}><option>active</option><option>draft</option><option>archived</option></select></label>
            <div><label className="radio"><input type="checkbox" checked={p.is_deal} onChange={set('is_deal')} /> Deal of the week</label><label className="radio"><input type="checkbox" checked={p.is_new} onChange={set('is_new')} /> Newly launched</label></div>
          </div>
        </div>
        <div className="card pad stack">
          <h3>Categories</h3>
          <div className="catpick">
            {(lk?.categories || []).filter((c) => !c.parent_id).map((g) => (
              <div key={g.id}><b>{g.name}</b>
                {(lk.categories || []).filter((c) => c.parent_id === g.id).map((c) => <label key={c.id} className="radio"><input type="checkbox" checked={p.category_ids.includes(c.id)} onChange={() => toggleCat(c.id)} /> {c.name}</label>)}</div>
            ))}
          </div>
          <h3>Images (one URL per line)</h3>
          <textarea className="input" rows="3" value={txt.images} onChange={(e) => setTxt({ ...txt, images: e.target.value })} placeholder="https://…" />
        </div>
      </div>

      <div className="card pad stack">
        <h3>Options & variants</h3>
        <label><span className="lbl">Options (one per line: Name: value1, value2)</span><textarea className="input" rows="3" value={txt.options} onChange={(e) => setTxt({ ...txt, options: e.target.value })} placeholder={'Size: 1 Sqmm, 1.5 Sqmm\nColour: Red, Black'} /></label>
        <div><button type="button" className="btn sm" onClick={generate}>Generate variants from options</button></div>
        <div className="tablewrap"><table className="tbl">
          <thead><tr><th>SKU *</th>{optNames.map((n) => <th key={n}>{n}</th>)}<th>MRP</th><th>Price *</th><th>GST %</th><th>Bulk: min qty</th><th>Bulk price</th><th /></tr></thead>
          <tbody>{p.variants.map((v, i) => {
            const bp = (v.bulk_prices || [])[0] || {};
            return (
              <tr key={v.id || i}>
                <td><input className="input xs wide" value={v.sku} onChange={(e) => setV(i, { sku: e.target.value })} required /></td>
                {optNames.map((n) => <td key={n}><input className="input xs wide" value={v.option_values?.[n] || ''} onChange={(e) => { const ov = { ...v.option_values, [n]: e.target.value }; setV(i, { option_values: ov, title: Object.values(ov).join(' / ') }); }} /></td>)}
                <td><input className="input xs" type="number" value={v.mrp} onChange={(e) => setV(i, { mrp: e.target.value })} /></td>
                <td><input className="input xs" type="number" value={v.price} onChange={(e) => setV(i, { price: e.target.value })} required /></td>
                <td><input className="input xs" type="number" value={v.gst_rate} onChange={(e) => setV(i, { gst_rate: e.target.value })} /></td>
                <td><input className="input xs" type="number" value={bp.min_qty || ''} onChange={(e) => setV(i, { bulk_prices: e.target.value ? [{ min_qty: e.target.value, price: bp.price || '' }] : [] })} /></td>
                <td><input className="input xs" type="number" value={bp.price || ''} onChange={(e) => setV(i, { bulk_prices: [{ min_qty: bp.min_qty || 10, price: e.target.value }] })} /></td>
                <td><button type="button" className="btn sm danger" disabled={p.variants.length === 1} onClick={() => setP({ ...p, variants: p.variants.filter((_, j) => j !== i) })}>×</button></td>
              </tr>
            );
          })}</tbody></table></div>
        <div><button type="button" className="btn sm" onClick={() => setP({ ...p, variants: [...p.variants, { sku: '', title: '', option_values: {}, mrp: '', price: '', gst_rate: 18, bulk_prices: [] }] })}>+ Add variant</button></div>
      </div>

      <div className="two">
        <div className="card pad stack">
          <h3>Highlights & specs</h3>
          <label><span className="lbl">Highlights (one per line)</span><textarea className="input" rows="4" value={txt.highlights} onChange={(e) => setTxt({ ...txt, highlights: e.target.value })} /></label>
          <label><span className="lbl">Technical specifications (Key: value per line)</span><textarea className="input" rows="4" value={txt.specs} onChange={(e) => setTxt({ ...txt, specs: e.target.value })} /></label>
        </div>
        <div className="card pad stack">
          <h3>Filters, tags & SEO</h3>
          <label><span className="lbl">Filter attributes (Key: value per line, e.g. Type: PPC)</span><textarea className="input" rows="3" value={txt.attributes} onChange={(e) => setTxt({ ...txt, attributes: e.target.value })} /></label>
          <label><span className="lbl">Tags (comma separated)</span><input className="input" value={txt.tags} onChange={(e) => setTxt({ ...txt, tags: e.target.value })} /></label>
          <label><span className="lbl">SEO title</span><input className="input" value={p.seo_title || ''} onChange={set('seo_title')} /></label>
          <label><span className="lbl">SEO description</span><textarea className="input" rows="2" value={p.seo_description || ''} onChange={set('seo_description')} /></label>
        </div>
      </div>
    </form>
  );
}
