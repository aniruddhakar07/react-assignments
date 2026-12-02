import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Shield,
} from 'lucide-react';
import { clearAuthError, loginUser } from '../store/slices/authSlice';
import { emitToast } from '../utils/toastBus';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const status = useSelector((state) => state.auth.status);
  const error = useSelector((state) => state.auth.error);
  const user = useSelector((state) => state.auth.user);
  const fromLocation = location.state?.from;
  const redirectTarget = fromLocation
    ? `${fromLocation.pathname || '/orders'}${fromLocation.search || ''}${
        fromLocation.hash || ''
      }`
    : '/orders';

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(redirectTarget, { replace: true });
    }
  }, [isAuthenticated, user, navigate, redirectTarget]);

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    dispatch(clearAuthError());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const resultAction = await dispatch(
      loginUser({
        mode,
        name,
        email,
        password,
      })
    );

    if (loginUser.fulfilled.match(resultAction)) {
      emitToast({
        title: `Welcome, ${resultAction.payload.name}`,
        description: `Signed in as ${resultAction.payload.role}.`,
        variant: 'success',
      });
    }
  };

  return (
    <section className="page-container auth-page-wrap">
      <div className="auth-card">
        <div className="auth-card-head">
          <div className="auth-badge-icon">
            <Lock size={20} />
          </div>
          <h1>{mode === 'login' ? 'Sign In to FluxMart' : 'Create Shopper Account'}</h1>
          <p>
            Simulated async authentication via <code>createAsyncThunk</code> with protected
            route redirects.
          </p>
        </div>

        {location.state?.from && (
          <div className="auth-redirect-banner">
            <Shield size={16} />
            <span>
              Sign in required to access <strong className="mono">{redirectTarget}</strong>.
            </span>
          </div>
        )}

        {/* Mode Switcher */}
        <div className="auth-mode-tabs">
          <button
            type="button"
            className={mode === 'login' ? 'active' : ''}
            onClick={() => handleModeSwitch('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'active' : ''}
            onClick={() => handleModeSwitch('register')}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="form-error-banner" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {mode === 'register' && (
            <div className="form-field">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                required
              />
            </div>
          )}

          <div className="form-field">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="auth-password">Password</label>
            <div className="password-input-wrap">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="btn-toggle-pass"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary btn-full"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>Authenticating…</span>
              </>
            ) : (
              <span>{mode === 'login' ? 'Sign In' : 'Create Account & Continue'}</span>
            )}
          </button>
        </form>

        <p className="auth-footer-note">
          Sign in or register using your email and any 6+ character password.
        </p>
      </div>
    </section>
  );
}
