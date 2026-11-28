import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { saveData } from '../store/dataSlice';
import { toast } from '../store/uiSlice';

export default function Footer() {
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const sub = async (e) => {
    e.preventDefault();
    const r = await dispatch(saveData({ url: '/newsletter', body: { email } }));
    dispatch(toast(r.error ? r.payload : 'Subscribed!', r.error ? 'error' : 'success'));
    if (!r.error) setEmail('');
  };
  return (
    <footer className="footer">
      <div className="container fgrid">
        <div>
          <div className="logo light">Bright<span>Look</span> Homes</div>
          <p>Genuine construction materials delivered across Nizamabad in 60 minutes.</p>
          <p>hello@brightlookhomes.in</p>
        </div>
        <div>
          <h4>Company</h4>
          <Link to="/pages/about-us">About Us</Link>
          <Link to="/pages/contact">Contact</Link>
          <Link to="/price-lists">Price Lists</Link>
          <Link to="/knowledge-hub">Knowledge Hub</Link>
          <Link to="/shop-by-category">Shop by Category</Link>
          <Link to="/faq">FAQ's</Link>
        </div>
        <div>
          <h4>Policy</h4>
          <Link to="/policies/refund-policy">Refund Policy</Link>
          <Link to="/policies/privacy-policy">Privacy Policy</Link>
          <Link to="/policies/terms-of-service">Terms of Service</Link>
          <Link to="/policies/shipping-policy">Shipping Policy</Link>
          <Link to="/policies/contact-information">Contact Information</Link>
        </div>
        <div>
          <h4>Stay updated</h4>
          <p>Get a first peek at new products and special offers.</p>
          <form onSubmit={sub} className="subform">
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
            <button className="btn primary">Subscribe</button>
          </form>
        </div>
      </div>
      <div className="copy">© {new Date().getFullYear()} Bright Look Homes · Building Floors Since 2000</div>
    </footer>
  );
}
