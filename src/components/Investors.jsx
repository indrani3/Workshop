import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import './Investors.css';

function Investors() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('register');
 const [session, setSession] = useState(null);
 const [investorProfile, setInvestorProfile] = useState(null);
 const [checkingSession, setCheckingSession] = useState(true);
 const [profileError, setProfileError] = useState('');
 useEffect(() => {
  let isMounted = true;

  // Listen for login and logout changes
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, newSession) => {
    if (!isMounted) return;

    setSession(newSession);
    setCheckingSession(false);
  });

  // Check whether a session already exists
  supabase.auth.getSession().then(({ data, error }) => {
    if (!isMounted) return;

    if (error) {
      console.error('Session check failed:', error.message);
    }

    setSession(data.session);
    setCheckingSession(false);
  });

  // Clean up the listener when the component unmounts
  return () => {
    isMounted = false;
    subscription.unsubscribe();
  };
}, []);
  // Registration form data
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Login form data
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Form feedback
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
   useEffect(() => {
    const loadInvestorProfile = async () => {
 

  if (!session) {
        setInvestorProfile(null);
        setProfileError('');
        setCheckingSession(false);
        return;
        }

        setCheckingSession(true);

        try {
          const { data, error } = await supabase
            .from('investors')
            .select('id, full_name, email, created_at')
            .eq('auth_user_id', session.user.id)
            .maybeSingle();

          if (error) {
            console.error('Failed to load investor profile:', error.message);
            setInvestorProfile(null);
            setProfileError('Unable to load your investor profile. Please try again.');
          } else {
            setInvestorProfile(data);
            setProfileError('');
          }
        } catch (error) {
          console.error('Failed to load investor profile:', error.message);
          setInvestorProfile(null);
          setProfileError('Unable to load your investor profile. Please try again.');
        } finally {
          setCheckingSession(false);
        }
    };

    loadInvestorProfile();
    }, [session]);
  // REGISTER INVESTOR
  const handleRegister = async (e) => {
    e.preventDefault();

    setMessage('');
    setErrorMessage('');

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Password must contain at least 8 characters.');
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
          emailRedirectTo: window.location.origin,
        },
      });

      if (error) throw error;

      if (data.session) {
        const { error: profileError } = await supabase.rpc(
          'register_investor',
          { p_full_name: fullName.trim() }
        );

        if (profileError) throw profileError;

        setMessage('Your investor account has been created successfully!');
      } else {
        setMessage(
          'Account created! Please verify your email before logging in.'
        );
      }

      setFullName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');

    } catch (error) {
      setErrorMessage(error.message || 'Unable to create your account.');
    } finally {
      setLoading(false);
    }
  };

  // LOGIN INVESTOR
  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage('');
    setErrorMessage('');

    try {
      setLoading(true);

      // Authenticate with Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim().toLowerCase(),
        password: loginPassword,
      });

      if (error) throw error;

      // Check existing investor profile
      const { data: profile, error: lookupError } = await supabase
        .from('investors')
        .select('id')
        .eq('auth_user_id', data.user.id)
        .maybeSingle();

      if (lookupError) throw lookupError;

      // Create profile if it doesn't exist
      if (!profile) {
        const investorName = data.user.user_metadata?.full_name;

        if (!investorName) {
          throw new Error('Your registered name could not be found.');
        }

        const { error: profileError } = await supabase.rpc(
          'register_investor',
          { p_full_name: investorName }
        );

        if (profileError) throw profileError;
      }

     navigate('/investor-dashboard');

    } catch (error) {
      setErrorMessage(error.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="investor-section" id="investor-portal">
      <div className="investor-container">

        <div className="investor-heading">
          <span className="investor-label">
            IIC-STCET INVESTOR PORTAL
          </span>

          <h2>
            Be Part of <span>the Innovation</span>
          </h2>

          <p>
            Register as an investor and participate in
            supporting promising startup ideas.
          </p>
        </div>

        <div className="investor-card">

          {/* ACCOUNT TABS */}
          <div className="investor-tabs">

            <button
              type="button"
              className={activeTab === 'register' ? 'active' : ''}
              onClick={() => {
                setActiveTab('register');
                setMessage('');
                setErrorMessage('');
              }}
            >
              Create Account
            </button>

            <button
              type="button"
              className={activeTab === 'login' ? 'active' : ''}
              onClick={() => {
                setActiveTab('login');
                setMessage('');
                setErrorMessage('');
              }}
            >
              Login
            </button>

          </div>

          <div className="investor-form-content">

            {/* REGISTRATION SECTION */}
            {activeTab === 'register' ? (
              <>
                <h3>Create Your Investor Account</h3>
                <p>Join us to support innovative startup ideas.</p>

                <form onSubmit={handleRegister} className="investor-form">

                  <div className="form-group">
                    <label htmlFor="investor-name">Full Name</label>
                    <input
                      id="investor-name"
                      type="text"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="investor-email">Email Address</label>
                    <input
                      id="investor-email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="investor-password">Password</label>
                    <input
                      id="investor-password"
                      type="password"
                      placeholder="Minimum 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength={8}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="confirm-password">
                      Confirm Password
                    </label>
                    <input
                      id="confirm-password"
                      type="password"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>

                  {errorMessage && (
                    <p className="form-error">{errorMessage}</p>
                  )}

                  {message && (
                    <p className="form-success">{message}</p>
                  )}

                  <button
                    type="submit"
                    className="investor-submit"
                    disabled={loading}
                  >
                    {loading ? 'Creating Account...' : 'Create Account'}
                  </button>

                </form>
              </>
            ) : (

              /* LOGIN SECTION */
              <>
                <h3>Welcome Back</h3>
                <p>Log in to access your investor account.</p>

                <form onSubmit={handleLogin} className="investor-form">

                  <div className="form-group">
                    <label htmlFor="login-email">Email Address</label>
                    <input
                      id="login-email"
                      type="email"
                      placeholder="Enter your registered email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="login-password">Password</label>
                    <input
                      id="login-password"
                      type="password"
                      placeholder="Enter your password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                    />
                  </div>

                  {errorMessage && (
                    <p className="form-error">{errorMessage}</p>
                  )}

                  {message && (
                    <p className="form-success">{message}</p>
                  )}

                  <button
                    type="submit"
                    className="investor-submit"
                    disabled={loading}
                  >
                    {loading ? 'Logging in...' : 'Login'}
                  </button>

                </form>
              </>
            )}

          </div>
        </div>
      </div>
    </section>
  );
}

export default Investors;
