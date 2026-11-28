import { useEffect } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from './store/authSlice';
import Header from './components/Header';
import Footer from './components/Footer';
import { Toasts } from './components/common';
import Home from './pages/Home';
import Listing from './pages/Listing';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import { AccountLayout, Orders, OrderDetail, Addresses, Wallet, Profile } from './pages/Account';
import { StaticPage, Faq, KnowledgeHub, Article, PriceLists, PriceListDetail, ShopByCategory, Calculator, NotFound } from './pages/Content';
import AdminApp from './admin/AdminApp';

function Shop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      <Header />
      <main className="main"><Outlet /></main>
      <Footer />
    </>
  );
}

const Private = ({ children }) => {
  const user = useSelector((s) => s.auth.user);
  const { pathname } = useLocation();
  return user ? children : <Navigate to={`/login?next=${pathname}`} replace />;
};

export default function App() {
  const dispatch = useDispatch();
  const token = useSelector((s) => s.auth.token);
  useEffect(() => { if (token) dispatch(fetchMe()); }, [token, dispatch]);

  return (
    <>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route element={<Shop />}>
          <Route path="/" element={<Home />} />
          <Route path="/collections/:slug" element={<Listing mode="collection" />} />
          <Route path="/plp" element={<Navigate to="/" replace />} />
          <Route path="/search" element={<Listing mode="search" />} />
          <Route path="/products/:handle" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Private><Checkout /></Private>} />
          <Route path="/login" element={<Login />} />
          <Route path="/account" element={<Private><AccountLayout /></Private>}>
            <Route index element={<Navigate to="orders" replace />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="addresses" element={<Addresses />} />
            <Route path="wallet" element={<Wallet />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route path="/pages/home-construction-calculator" element={<Calculator />} />
          <Route path="/pages/:slug" element={<StaticPage />} />
          <Route path="/policies/:slug" element={<StaticPage />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/knowledge-hub" element={<KnowledgeHub />} />
          <Route path="/knowledge-hub/:slug" element={<Article />} />
          <Route path="/price-lists" element={<PriceLists />} />
          <Route path="/price-lists/:slug" element={<PriceListDetail />} />
          <Route path="/shop-by-category" element={<ShopByCategory />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <Toasts />
    </>
  );
}
