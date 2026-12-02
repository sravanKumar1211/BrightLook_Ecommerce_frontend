import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useData } from '../store/hooks';
import ProductCard from '../components/ProductCard';
import { imgUrl } from '../api/client';
import { Spinner, ErrorBox, Empty, Pager } from '../components/common';

const SORTS = [['relevance', 'Relevance'], ['price_asc', 'Price: Low to High'], ['price_desc', 'Price: High to Low'], ['newest', 'Newest'], ['discount', 'Discount']];

/** Shared by /collections/:slug and /search */
export default function Listing({ mode }) {
  const { slug } = useParams();
  const [sp, setSp] = useSearchParams();
  const [drawer, setDrawer] = useState(false);
  const page = Number(sp.get('page') || 1);
  const sort = sp.get('sort') || 'relevance';
  const brands = sp.getAll('brand');
  const attrs = sp.getAll('f');
  const q = sp.get('q') || '';

  const params = useMemo(() => {
    const p = { page, sort, limit: 24 };
    if (brands.length) p.brand = brands.join(',');
    if (attrs.length) p.f = attrs;
    if (mode === 'search') p.q = q;
    if (sp.get('min_price')) p.min_price = sp.get('min_price');
    if (sp.get('max_price')) p.max_price = sp.get('max_price');
    return p;
    // eslint-disable-next-line
  }, [sp, mode, q]);

  const url = mode === 'search' ? '/search' : `/collections/${slug}`;
  const { data, loading, error } = useData('listing', url, params);
  const { data: tree } = useData('categories', '/categories');

  const toggle = (key, value) => {
    const next = new URLSearchParams(sp);
    const cur = next.getAll(key);
    next.delete(key);
    (cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value]).forEach((v) => next.append(key, v));
    next.delete('page');
    setSp(next);
  };
  const setParam = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); n.delete('page'); setSp(n); };

  if (error) return <div className="container"><ErrorBox message={error} /></div>;
  const cat = data?.category;
  const facets = data?.facets;
  const group = (tree || []).find((g) => (g.children || []).some((c) => c.slug === slug));
  const siblings = group ? group.children : [];
  const title = mode === 'search' ? `Search results for “${q}”` : cat?.name;

  const filters = facets && (
    <div className="filters">
      <h4>Filter</h4>
      {facets.brands.length > 0 && (
        <details open>
          <summary>Brand</summary>
          {facets.brands.map((b) => (
            <label key={b.slug}><input type="checkbox" checked={brands.includes(b.slug)} onChange={() => toggle('brand', b.slug)} /> {b.name} <small>({b.count})</small></label>
          ))}
        </details>
      )}
      {Object.entries(facets.attributes).map(([k, vals]) => (
        <details key={k}>
          <summary>{k}</summary>
          {vals.map((v) => {
            const val = `${k}:${v.value}`;
            return <label key={val}><input type="checkbox" checked={attrs.includes(val)} onChange={() => toggle('f', val)} /> {v.value} <small>({v.count})</small></label>;
          })}
        </details>
      ))}
      <details>
        <summary>Price</summary>
        <div className="pricefilter">
          <input className="input" placeholder={`Min ${facets.price?.min ?? ''}`} defaultValue={sp.get('min_price') || ''} onBlur={(e) => setParam('min_price', e.target.value)} />
          <input className="input" placeholder={`Max ${facets.price?.max ?? ''}`} defaultValue={sp.get('max_price') || ''} onBlur={(e) => setParam('max_price', e.target.value)} />
        </div>
      </details>
      {(brands.length > 0 || attrs.length > 0) && <button className="btn sm" onClick={() => setSp(mode === 'search' ? { q } : {})}>Clear filters</button>}
    </div>
  );

  return (
    <div className="container">
      <div className="crumbs">
        <Link to="/">Home</Link>
        {cat?.parent_name && <> / <span>{cat.parent_name}</span></>}
        {title && <> / <b>{title}</b></>}
      </div>
      <div className="list-h">
        <h1>{title}</h1>
        <span>{data ? `${data.total} products` : ''}</span>
        <button className="btn sm filt-btn" onClick={() => setDrawer(!drawer)}>Filters</button>
        <label className="sortbox">Sort by:
          <select className="input" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      </div>

      <div className={`listing ${drawer ? 'show-filters' : ''}`}>
        <aside>
          {siblings.length > 1 && (
            <ul className="hp-side">
              {siblings.map((c) => (
                <li key={c.id}><Link to={`/collections/${c.slug}`} className={c.slug === slug ? 'on' : ''}>
                  <span className="hp-sideimg">{c.image_url ? <img src={imgUrl(c.image_url)} alt="" /> : <span>{c.icon}</span>}</span>{c.name}
                </Link></li>
              ))}
            </ul>
          )}
          {filters}
        </aside>
        <div>
          {loading && !data ? <Spinner /> : data.products.length === 0 ? (
            <Empty title="No products found"><p>Try changing your filters or search term.</p></Empty>
          ) : (
            <div className="grid">{data.products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          )}
          {data && <Pager page={data.page} limit={data.limit} total={data.total} onChange={(p) => setParam('page', p)} />}
        </div>
      </div>
    </div>
  );
}
