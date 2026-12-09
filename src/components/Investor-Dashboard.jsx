
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import './Investor-Dashboard.css';

function InvestorDashboard() {
  const navigate = useNavigate();

  const [investorProfile, setInvestorProfile] = useState(null);
  const [investment, setInvestment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [investmentLoading, setInvestmentLoading] = useState(false);
  const [error, setError] = useState('');
  const [investmentError, setInvestmentError] = useState('');

  // CHECK AUTHENTICATION, LOAD PROFILE AND INVESTMENT
  useEffect(() => {
    let isMounted = true;

    const checkInvestor = async () => {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (!isMounted) return;

        if (sessionError || !session) {
          navigate('/', { replace: true });
          return;
        }

        // Fetch investor profile
        const { data, error: profileError } = await supabase
          .from('investors')
          .select('id, full_name, created_at')
          .eq('auth_user_id', session.user.id)
          .maybeSingle();

        if (!isMounted) return;

        if (profileError || !data) {
          setError('Unable to load your investor profile.');
          return;
        }

        setInvestorProfile(data);

        // Fetch investment using secure Supabase RPC
        setInvestmentLoading(true);

        const {
          data: investmentData,
          error: fetchError,
        } = await supabase.rpc('get_my_investment');

        if (!isMounted) return;

        if (fetchError) {
          console.error('Investment loading error:', fetchError);
          setInvestmentError(
            'Unable to load your investment details.'
          );
        } else {
          setInvestment(investmentData?.[0] ?? null);
        }

      } catch (error) {
        console.error('Dashboard loading error:', error);

        if (isMounted) {
          setError(
            'Something went wrong while loading your dashboard.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
          setInvestmentLoading(false);
        }
      }
    };

    checkInvestor();

    // Listen for logout or session changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!newSession) {
        navigate('/', { replace: true });
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  // LOGOUT
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError('Unable to log out. Please try again.');
      return;
    }

    navigate('/', { replace: true });
  };

  // FORMAT CURRENCY
  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading your investor dashboard...
      </div>
    );
  }

  // ERROR SCREEN
  if (error || !investorProfile) {
    return (
      <div className="dashboard-error">
        {error || 'Investor profile not found.'}
      </div>
    );
  }

  return (
    <main className="investor-dashboard">
      <div className="dashboard-container">

        {/* WELCOME HEADER */}
        <header className="dashboard-header">

          <div className="welcome-badge">
            <span className="welcome-dot"></span>
            IIC · STCET INVESTOR PORTAL
          </div>

          <h1>
            Welcome back,
            <span className="investor-name">
              {' '}{investorProfile.full_name}!
            </span>
          </h1>

          <p>
            Your investment journey starts here.
            Explore your portfolio and track startup growth.
          </p>

          <div className="welcome-divider"></div>

          {/* HEADER ACTIONS */}
          <div className="dashboard-header-actions">

            <button
              className="dashboard-leaderboard-link"
              onClick={() => navigate('/leaderboard')}
            >
              Leaderboard
            </button>

            <button
              className="logout-button"
              onClick={handleLogout}
            >
              <span>Logout</span>
              <span className="logout-arrow">↗</span>
            </button>

          </div>
        </header>

        {/* MY INVESTMENTS */}
        <section className="dashboard-investments">

          <h2 className="dashboard-section-title">
            My Investments
          </h2>

          {investmentLoading ? (
            <div className="dashboard-empty">
              Loading your investment details...
            </div>
          ) : investmentError ? (
            <div className="dashboard-empty">
              <p>{investmentError}</p>
            </div>
          ) : !investment ? (
            <div className="dashboard-empty">
              <h3>No investment records yet</h3>
              <p>
                Your investment details will appear here once
                the IIC council records your investment.
              </p>
            </div>
          ) : (
            <div className="investment-details-card">

              <div className="investment-highlight">
                <span>Investment Amount</span>
                <h3>{formatAmount(investment.amount)}</h3>
              </div>

              <div className="investment-detail-row">
                <span>Startup Team</span>
                <strong>
                  {investment.team_name || 'Team not found'}
                </strong>
              </div>

              <div className="investment-detail-row">
                <span>Cheque Number</span>
                <strong>
                  {investment.cheque_number || 'Not recorded'}
                </strong>
              </div>

              <div className="investment-detail-row">
                <span>Cheque Receipt Date</span>
                <strong>
                  {investment.received_at
                    ? new Date(
                        investment.received_at
                      ).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })
                    : 'Pending confirmation'}
                </strong>
              </div>

              <div className="investment-detail-row">
                <span>Investment Status</span>
                <strong className="investment-status">
                  {investment.received_at
                    ? 'Received'
                    : 'Awaiting confirmation'}
                </strong>
              </div>

            </div>
          )}
        </section>

        {/* STARTUP LEADERBOARD */}
        <section className="dashboard-leaderboard">

          <h2 className="dashboard-section-title">
            Startup Leaderboard
          </h2>

          <div className="dashboard-empty">
            <p>
              View the latest startup rankings and investment totals.
            </p>

            <button
              className="dashboard-leaderboard-link"
              onClick={() => navigate('/leaderboard')}
            >
              View Leaderboard
            </button>
          </div>

        </section>

      </div>
    </main>
  );
}

export default InvestorDashboard;
