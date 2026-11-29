import { Link } from 'react-router-dom';
import { useData } from '../store/hooks';
import ProductCard from '../components/ProductCard';
import { Spinner, ErrorBox } from '../components/common';

export default function Home() {
  const { data, loading, error } = useData('home', '/home');
  if (loading && !data) return <Spinner />;
  if (error) return <div className="container"><ErrorBox message={error} /></div>;
  const { hero = [], tiles = [], categories = [], deals = [], testimonials = [] } = data || {};
  const h = hero[0];
  const groups = categories.filter((g) => g.children && g.children.length);

  return (
    <div className="home">
      {h && (
        <section className="hero">
          <div className="container">
            <div>
              <h1>{h.title}</h1>
              <p>{h.subtitle}</p>
              <Link to={h.link} className="btn dark">{h.cta_label}</Link>
            </div>
            <div className="hero-badge">60<small>min</small></div>
          </div>
        </section>
      )}

      <div className="container">
        {groups.length > 0 && (
          <section className="catcards">
            {groups.slice(0, 4).map((g) => (
              <div className="ccard" key={g.id}>
                <h2>{g.name}</h2>
                <div className="cgrid">
                  {g.children.slice(0, 4).map((c) => (
                    <Link key={c.id} to={`/collections/${c.slug}`} className="citem">
                      <span className="cico">{c.icon}</span>
                      <span>{c.name}</span>
                    </Link>
                  ))}
                </div>
                <Link to={`/collections/${g.children[0].slug}`} className="link">See all in {g.name}</Link>
              </div>
            ))}
          </section>
        )}

        <section className="railbox">
          <div className="rail-h">
            <h2>Deals Of The Week</h2>
            <p>{deals.length} products at our lowest ever price</p>
          </div>
          <div className="rail">{deals.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>

        {groups.length > 4 && (
          <section className="catcards" style={{ marginTop: 16 }}>
            {groups.slice(4, 8).map((g) => (
              <div className="ccard" key={g.id}>
                <h2>{g.name}</h2>
                <div className="cgrid">
                  {g.children.slice(0, 4).map((c) => (
                    <Link key={c.id} to={`/collections/${c.slug}`} className="citem">
                      <span className="cico">{c.icon}</span>
                      <span>{c.name}</span>
                    </Link>
                  ))}
                </div>
                <Link to={`/collections/${g.children[0].slug}`} className="link">See all in {g.name}</Link>
              </div>
            ))}
          </section>
        )}

        <section className="tiles">
          {tiles.map((t) => (
            <Link key={t.id} to={t.link} className="tile" style={{ background: t.bg_color }}>
              <small>{t.subtitle}</small>
              <b>{t.title}</b>
              <span className="btn dark sm">{t.cta_label}</span>
            </Link>
          ))}
        </section>

        <section className="railbox">
          <div className="rail-h">
            <h2>Customers love Bright Look Homes</h2>
            <p>Join thousands of happy customers who made the switch.</p>
          </div>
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
    </div>
  );
}
