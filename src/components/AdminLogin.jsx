
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import './AdminLogin.css';

function AdminLogin() {
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // LOGIN AND VERIFY ADMIN
  const handleLogin = async (e) => {
    e.preventDefault();

    setError('');
    setMessage('');
    setLoading(true);

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) throw loginError;

      // Automatically create profile if email is verified.
      const { data: adminData, error: adminError } =
        await supabase.rpc('register_admin_profile', {
          p_full_name: fullName.trim() || email.trim().split('@')[0],
        });

      if (adminError) throw adminError;

      if (!adminData?.success) {
        throw new Error('Admin profile verification failed.');
      }

      navigate('/admin-dashboard', { replace: true });

    } catch (err) {
      console.error('Admin login error:', err);

      await supabase.auth.signOut();

      setError(
        err.message?.includes('verify your email')
          ? 'Please verify your email before logging in.'
          : 'Invalid credentials or admin access unavailable.'
      );
    } finally {
      setLoading(false);
    }
  };

  // SIGN UP
  const handleSignup = async (e) => {
    e.preventDefault();

    setError('');
    setMessage('');
    setLoading(true);

    try {
      const { data, error: signupError } =
        await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
            emailRedirectTo:
              `${window.location.origin}/admin-login`,
          },
        });

      if (signupError) throw signupError;

      // If email confirmation is enabled, session is normally null.
      if (data.session) {
        const { error: profileError } =
          await supabase.rpc('register_admin_profile', {
            p_full_name: fullName.trim(),
          });

        if (profileError) throw profileError;

        navigate('/admin-dashboard', { replace: true });
        return;
      }

      setMessage(
        'Registration successful! Please check your email and click the verification link. After verification, return here and log in.'
      );

      setMode('login');
      setPassword('');

    } catch (err) {
      console.error('Admin signup error:', err);
      setError(err.message || 'Unable to create your account.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setError('');
    setMessage('');
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">

        <div className="admin-login-brand">
          IIC <span>·</span> STCET
        </div>

        <div className="admin-login-icon">
          <span>✦</span>
        </div>

        <h1>Admin Portal</h1>

        <p className="admin-login-subtitle">
          Manage the IIC-STCET event
        </p>

        {/* LOGIN AND SIGNUP TABS */}
        <div className="admin-auth-tabs">
          <button
            type="button"
            className={mode === 'login' ? 'active' : ''}
            onClick={() => switchMode('login')}
          >
            Login
          </button>

          <button
            type="button"
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => switchMode('signup')}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={mode === 'login' ? handleLogin : handleSignup}>

          {/* FULL NAME */}
          {mode === 'signup' && (
            <div className="admin-form-group">
              <label htmlFor="admin-name">
                Full Name
              </label>

              <input
                id="admin-name"
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          {/* EMAIL */}
          <div className="admin-form-group">
            <label htmlFor="admin-email">
              Email Address
            </label>

            <input
              id="admin-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* PASSWORD */}
          <div className="admin-form-group">
            <label htmlFor="admin-password">
              Password
            </label>

            <input
              id="admin-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          {error && (
            <div className="admin-login-error">
              {error}
            </div>
          )}

          {message && (
            <div className="admin-login-success">
              {message}
            </div>
          )}

          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>

        </form>

        <p className="admin-login-footer">
          IIC · STCET Administration Portal
        </p>

      </div>
    </main>
  );
}

export default AdminLogin;
