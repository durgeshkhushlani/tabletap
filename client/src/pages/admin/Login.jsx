import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import api from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import foodBg from '../../assets/food-bg.svg';
import './Login.css';

function validate(form, isRegister) {
  const errors = {};
  if (isRegister && !form.restaurantName.trim()) errors.restaurantName = 'Please enter your restaurant name.';
  if (isRegister && !form.name.trim()) errors.name = 'Please enter your name.';
  if (isRegister && form.servesNonVeg === null) errors.servesNonVeg = 'Please choose what your kitchen serves.';
  if (!form.email.trim()) errors.email = 'Please enter your email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
    errors.email = 'That email looks incomplete. Use a format like name@example.com.';
  if (!form.password) errors.password = 'Please enter your password.';
  else if (isRegister && form.password.length < 6) errors.password = 'Use at least 6 characters.';
  return errors;
}

function EyeIcon({ off }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M4 4l16 16" />}
    </svg>
  );
}

export default function Login() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ restaurantName: '', name: '', email: '', password: '', servesNonVeg: null });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  if (token) return <Navigate to="/admin" replace />;

  const isRegister = mode === 'register';

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const found = validate(form, isRegister);
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      const { data } = await api.post(`/auth/${mode}`, { ...form, email: form.email.trim() });
      login(data.token);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "We couldn't reach the server. Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  const switchMode = () => {
    setError('');
    setErrors({});
    setMode(isRegister ? 'login' : 'register');
  };

  const field = (key, label, props) => (
    <div className="auth-field">
      <label htmlFor={key}>{label}</label>
      <div className="auth-input">
        <input
          id={key}
          value={form[key]}
          onChange={(e) => {
            setForm({ ...form, [key]: e.target.value });
            setErrors({ ...errors, [key]: undefined });
          }}
          aria-invalid={Boolean(errors[key])}
          {...props}
        />
        {key === 'password' && (
          <button
            type="button"
            className="auth-eye"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            <EyeIcon off={showPassword} />
          </button>
        )}
      </div>
      {errors[key] && <div className="auth-field-error">{errors[key]}</div>}
    </div>
  );

  return (
    <main className="auth-page" style={{ '--food-bg': `url("${foodBg}")` }}>
      <div className="auth-card">
        <h1>TableTap</h1>
        <p className="auth-subtitle">{isRegister ? 'Set up your restaurant' : 'Welcome back to your kitchen'}</p>
        <form onSubmit={submit} noValidate>
          {isRegister && (
            <>
              {field('restaurantName', 'Restaurant name', { placeholder: 'e.g. Spice Garden' })}
              {field('name', 'Your name', { autoComplete: 'name' })}
              <fieldset className="auth-field auth-choice">
                <legend>What does your kitchen serve?</legend>
                {[[false, 'Pure veg'], [true, 'Veg and non-veg']].map(([value, text]) => (
                  <label key={text}>
                    <input
                      type="radio"
                      name="servesNonVeg"
                      checked={form.servesNonVeg === value}
                      onChange={() => {
                        setForm({ ...form, servesNonVeg: value });
                        setErrors({ ...errors, servesNonVeg: undefined });
                      }}
                    />
                    {text}
                  </label>
                ))}
                {errors.servesNonVeg && <div className="auth-field-error">{errors.servesNonVeg}</div>}
              </fieldset>
            </>
          )}
          {field('email', 'Email', { type: 'email', autoComplete: 'email', placeholder: 'name@example.com' })}
          {field('password', 'Password', {
            type: showPassword ? 'text' : 'password',
            autoComplete: isRegister ? 'new-password' : 'current-password',
          })}
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="primary auth-submit" disabled={busy}>
            {busy ? 'Please wait…' : isRegister ? 'Create restaurant' : 'Log in'}
          </button>
        </form>
        <p className="auth-switch">
          {isRegister ? 'Already registered? ' : 'New restaurant? '}
          <button type="button" onClick={switchMode}>{isRegister ? 'Log in' : 'Register'}</button>
        </p>
      </div>
    </main>
  );
}
