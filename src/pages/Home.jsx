import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useData } from '../store/hooks';
import ProductCard from '../components/ProductCard';
import { Spinner, ErrorBox, Img } from '../components/common';

const BRANDS = [
  ['Polycab', '#fff', '#e4572e'], ['Jaquar', '#01add3', '#fff'], ['Hettich', '#fff', '#1c1c1c'],
  ['Havells', '#fff', '#d71f26'], ['Anchor', '#fff', '#0b5cab'], ['Asian Paints', '#384047', '#fff'],
  ['UltraTech', '#fff', '#f2a900'], ['Fevicol', '#e9f8f9', '#056b84'], ['Bosch', '#fff', '#b3282d'],
];
const AREAS = ['Nizamabad City', 'Armoor', 'Kamareddy', 'Bodhan', 'Banswada', 'Balkonda', 'Narayanpet', 'Hyderabad'];

export default function Home() {
  const { data, loading, error } = useData('home', '/home');
  const { data: articles } = useData('articles', '/articles');
  const { hash } = useLocation();
  useEffect(() => {
    if (hash && data) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash, data]);

  if (loading && !data) return <Spinner />;
  if (error) return <div className="container"><ErrorBox message={error} /></div>;
  const { hero = [], tiles = [], categories = [], deals = [], testimonials = [] } = data || {};
  const h = hero[0];
  const leafs = categories.filter((c) => c.parent_id);
  const cards = leafs.length ? leafs : categories.flatMap((g) => g.children || []);

  return (
    <div className="home hp-home">
      <div className="container">
        {h && (
          <section className="hp-hero">
            <div>
              <h1>{h.title}</h1>
              <p>{h.subtitle}</p>
              <Link to={h.link} className="hp-cta">{h.cta_label}</Link>
            </div>
            <div className="hp-badge">60<small>min</small></div>
          </section>
        )}

        <section className="hp-sec" aria-label="Shop by category">
          <h2>Shop by category</h2>
          <div className="hp-cats">
            {cards.map((c) => (
              <Link key={c.id} to={`/collections/${c.slug}`} className="hp-cat">
                <span className="hp-catimg">{c.image_url ? <Img src={c.image_url} alt={c.name} seed={c.id} /> : <span className="hp-emoji">{c.icon}</span>}</span>
                <span>{c.name}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="hp-sec">
          <div className="rail-h"><h2>Deals of the week</h2><p>{deals.length} products at our lowest ever price</p></div>
          <div className="rail">{deals.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>

        <section className="hp-sec" aria-label="Top brands">
          <h2>Top brands</h2>
          <div className="hp-brands">
            {BRANDS.map(([n, bg, fg]) => (
              <Link key={n} to={`/search?q=${encodeURIComponent(n)}`} className="hp-brandtile" style={{ background: bg, color: fg }}>{n}</Link>
            ))}
          </div>
        </section>

        {tiles.length > 0 && (
          <section className="tiles">
            {tiles.map((t) => (
              <Link key={t.id} to={t.link} className="tile" style={{ background: t.bg_color }}>
                <small>{t.subtitle}</small>
                <b>{t.title}</b>
                <span className="btn dark sm">{t.cta_label}</span>
              </Link>
            ))}
          </section>
        )}
      </div>

      <section id="locations" className="hp-locs">
        <div className="container center">
          <span className="hp-pill">⬢ SERVICE COVERAGE</span>
          <h2>Delivering across <span>Nizamabad &amp; Telangana</span></h2>
          <p>Enter your pincode to see delivery time and availability for your address.</p>
          <div className="hp-areas">{AREAS.map((a) => <span key={a} className="hp-area">{a}</span>)}</div>
        </div>
      </section>

      <section className="hp-tips">
        <div className="container center">
          <h2>Tips &amp; Guides</h2>
          <p>Discover insightful blogs and articles from Bright Look Homes</p>
          <div className="hp-tiprail">
            {(articles || []).slice(0, 8).map((a) => (
              <Link key={a.id} to={`/knowledge-hub/${a.slug}`} className="hp-tipcard">
                <span className="hp-tag">{a.category}</span>
                <b>{a.title}</b>
                <p>{a.summary}</p>
              </Link>
            ))}
          </div>
          <Link to="/knowledge-hub" className="hp-cta dark">View all articles</Link>
        </div>
      </section>

      {testimonials.length > 0 && (
        <div className="container">
          <section className="hp-sec">
            <h2>Customers love Bright Look Homes</h2>
            <div className="testi">
              {testimonials.map((t) => (
                <div className="card tcard" key={t.id}>
                  <div className="play">▶</div>
                  <p>“{t.quote}”</p>
                  <b>{t.name}</b>
                  <small> {t.role}</small>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
