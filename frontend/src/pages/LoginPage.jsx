import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertCircle, ArrowRight, BarChart3, Boxes, Eye, EyeOff, Lock, ShieldCheck, Sparkles, User, Zap,
} from 'lucide-react';
import ThemeToggle from '../components/common/ThemeToggle';
import { Spinner } from '../components/common/Feedback';
import useToast from '../hooks/useToast';
import { loginUser } from '../store/authSlice';
import { validateLoginForm, validateLoginPassword, validateUsername } from '../utils/validators';

const demoCredentials = { username: 'emilys', password: 'emilyspass' };

const showcaseFeatures = [
  { icon: BarChart3, title: 'Live analytics', text: 'Charts generated in real time from MongoDB aggregation' },
  { icon: ShieldCheck, title: 'Secure sessions', text: 'Automatic session renewal with JWT access and refresh tokens' },
  { icon: Zap, title: 'Fast workflows', text: 'Ctrl + K search, CSV export and low stock alerts' },
];

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const accessToken = useSelector((state) => state.auth.accessToken);
  const isSubmitting = useSelector((state) => state.auth.status === 'loading');

  const [values, setValues] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({ username: '', password: '' });
  const [touched, setTouched] = useState({ username: false, password: false });
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [serverError, setServerError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

  const redirectTo = location.state?.from?.pathname || '/';

  if (accessToken) return <Navigate to={redirectTo} replace />;

  const validators = { username: validateUsername, password: validateLoginPassword };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setServerError('');
    // After the first blur, validate live on every keystroke
    if (touched[name]) setErrors((previous) => ({ ...previous, [name]: validators[name](value) }));
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    setTouched((previous) => ({ ...previous, [name]: true }));
    setErrors((previous) => ({ ...previous, [name]: validators[name](value) }));
  };

  const triggerShake = () => setShakeKey((key) => key + 1);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const formErrors = validateLoginForm(values);
    setErrors(formErrors);
    setTouched({ username: true, password: true });

    if (formErrors.username || formErrors.password) {
      triggerShake();
      return;
    }

    const result = await dispatch(
      loginUser({ username: values.username.trim(), password: values.password, remember: rememberMe })
    );

    if (loginUser.fulfilled.match(result)) {
      if (result.payload.offlineMode) {
        toast.info(`Welcome, ${result.payload.user.firstName}! The live API is unreachable, so offline demo data is being used.`);
      } else {
        toast.success(`Welcome back, ${result.payload.user.firstName}!`);
      }
      navigate(redirectTo, { replace: true });
      return;
    }

    const { message, fieldErrors } = result.payload || {};
    setServerError(message || 'Login failed');
    if (fieldErrors) setErrors((previous) => ({ ...previous, ...fieldErrors }));
    triggerShake();
  };

  const fillDemoCredentials = () => {
    setValues(demoCredentials);
    setErrors({ username: '', password: '' });
    setServerError('');
  };

  return (
    <div className="login-page">
      <aside className="login-showcase">
        <div className="login-showcase-glow login-showcase-glow-one" />
        <div className="login-showcase-glow login-showcase-glow-two" />

        <div className="login-brand">
          <span className="brand-logo brand-logo-large">
            <Boxes size={24} />
          </span>
          <span className="brand-name">
            Stock<span>Pilot</span>
          </span>
        </div>

        <div className="login-showcase-content">
          <p className="login-eyebrow">
            <Sparkles size={15} /> Inventory made simple
          </p>
          <h1>Run your entire product catalogue from one smart dashboard.</h1>
          <p className="login-showcase-subtitle">
            Products, stock, team members and analytics, all in one place, in both light and dark themes.
          </p>

          <ul className="login-feature-list">
            {showcaseFeatures.map(({ icon: Icon, title, text }) => (
              <li key={title} className="login-feature-item">
                <span className="login-feature-icon"><Icon size={18} /></span>
                <div>
                  <strong>{title}</strong>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="login-floating-card login-floating-card-top">
          <span>Inventory value</span>
          <strong>$2.4M</strong>
          <small>+12.4% this month</small>
        </div>
        <div className="login-floating-card login-floating-card-bottom">
          <span>Products live</span>
          <strong>194</strong>
          <small>across 24 categories</small>
        </div>
      </aside>

      <main className="login-panel">
        <div className="login-panel-topbar">
          <span className="login-mobile-brand">
            <span className="brand-logo"><Boxes size={18} /></span>
            <span className="brand-name">Stock<span>Pilot</span></span>
          </span>
          <ThemeToggle />
        </div>

        <div className="login-panel-body">
          <form
            key={shakeKey}
            className={`login-card ${shakeKey > 0 ? 'login-card-shake' : ''}`}
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="login-card-header">
              <h2>Welcome back 👋</h2>
              <p>Sign in to your account to open the dashboard.</p>
            </div>

            {serverError && (
              <div className="login-alert" role="alert">
                <AlertCircle size={18} />
                <span>{serverError}</span>
              </div>
            )}

            <div className={`login-field ${touched.username && errors.username ? 'login-field-invalid' : ''}`}>
              <label htmlFor="username">Username</label>
              <div className="login-input-wrapper">
                <User size={18} className="login-input-icon" />
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="e.g. emilys"
                  value={values.username}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(touched.username && errors.username)}
                />
              </div>
              {touched.username && errors.username && <p className="login-field-error">{errors.username}</p>}
            </div>

            <div className={`login-field ${touched.password && errors.password ? 'login-field-invalid' : ''}`}>
              <label htmlFor="password">Password</label>
              <div className="login-input-wrapper">
                <Lock size={18} className="login-input-icon" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  onKeyUp={(event) => setCapsLockOn(event.getModifierState('CapsLock'))}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(touched.password && errors.password)}
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {capsLockOn && <p className="login-field-warning">Caps Lock is on</p>}
              {touched.password && errors.password && <p className="login-field-error">{errors.password}</p>}
            </div>

            <label className="login-remember">
              <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} />
              <span className="login-remember-box" />
              <span>Remember me on this device</span>
            </label>

            <button type="submit" className="login-submit-button" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Spinner size={18} /> Signing in…
                </>
              ) : (
                <>
                  Sign in <ArrowRight size={18} />
                </>
              )}
            </button>

            <div className="login-demo-box">
              <div>
                <strong>Demo account</strong>
                <p>
                  <code>{demoCredentials.username}</code> / <code>{demoCredentials.password}</code>
                </p>
              </div>
              <button type="button" className="login-demo-button" onClick={fillDemoCredentials} disabled={isSubmitting}>
                Auto fill
              </button>
            </div>
          </form>

          <p className="login-footnote">Login is verified against the free DummyJSON API, and the session is created by our Express + MongoDB backend.</p>
        </div>
      </main>
    </div>
  );
}
