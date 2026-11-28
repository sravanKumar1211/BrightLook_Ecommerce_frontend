import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { sendOtp, verifyOtp, resetOtp, clearAuthError } from '../store/authSlice';
import { ErrorBox } from '../components/common';

export default function Login() {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const { user, loading, error, otpSent, devOtp } = useSelector((s) => s.auth);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');

  useEffect(() => { dispatch(clearAuthError()); dispatch(resetOtp()); }, [dispatch]);
  useEffect(() => { if (user) nav(sp.get('next') || '/', { replace: true }); }, [user, nav, sp]);

  return (
    <div className="container narrow">
      <div className="card pad authbox">
        <h2>Login / Sign up</h2>
        <p className="muted">Enter your mobile number to get an OTP.</p>
        {!otpSent ? (
          <form className="stack" onSubmit={(e) => { e.preventDefault(); dispatch(sendOtp(phone)); }}>
            <input className="input" inputMode="numeric" placeholder="10-digit mobile number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} autoFocus />
            <ErrorBox message={error} />
            <button className="btn primary" disabled={loading || phone.length !== 10}>{loading ? 'Sending…' : 'Send OTP'}</button>
          </form>
        ) : (
          <form className="stack" onSubmit={(e) => { e.preventDefault(); dispatch(verifyOtp({ phone, otp, name })); }}>
            <div className="alert ok">OTP sent to +91 {phone}{devOtp && <> · <b>Dev OTP: {devOtp}</b></>}</div>
            <input className="input" placeholder="Your name (new users)" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="input" inputMode="numeric" placeholder="Enter OTP" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} autoFocus />
            <ErrorBox message={error} />
            <button className="btn primary" disabled={loading || otp.length < 4}>{loading ? 'Verifying…' : 'Verify & Continue'}</button>
            <button type="button" className="link" onClick={() => dispatch(resetOtp())}>Change number</button>
          </form>
        )}
      </div>
    </div>
  );
}
