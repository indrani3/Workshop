       
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import './AdminDashboard.css';

function AdminDashboard() {
  const navigate = useNavigate();

  // ADMIN STATE
  const [admin, setAdmin] = useState(null);
  const [activeSection, setActiveSection] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // OVERVIEW STATISTICS
  const [overview, setOverview] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [overviewError, setOverviewError] = useState('');

  // TEAM MANAGEMENT
  const [teams, setTeams] = useState([]);
  const [teamsLoading, setTeamsLoading] = useState(false);
  const [teamsError, setTeamsError] = useState('');
  const [teamSearch, setTeamSearch] = useState('');
  const [selectedTeam, setSelectedTeam] = useState(null);

  // INVESTOR MANAGEMENT
  const [investors, setInvestors] = useState([]);
  const [investorsLoading, setInvestorsLoading] = useState(false);
  const [investorsError, setInvestorsError] = useState('');
  const [investorSearch, setInvestorSearch] = useState('');
// INVESTMENT MANAGEMENT
const [investments, setInvestments] = useState([]);
const [investmentsLoading, setInvestmentsLoading] = useState(false);
const [investmentsError, setInvestmentsError] = useState('');
const [investmentSearch, setInvestmentSearch] = useState('');
// INVESTMENT FORM
const [selectedInvestorId, setSelectedInvestorId] = useState('');
const [selectedTeamId, setSelectedTeamId] = useState('');
const [investmentAmount, setInvestmentAmount] = useState('');
const [chequeNumber, setChequeNumber] = useState('');
const [chequeReceived, setChequeReceived] = useState(false);

const [savingInvestment, setSavingInvestment] = useState(false);
const [investmentFormError, setInvestmentFormError] = useState('');
const [investmentFormSuccess, setInvestmentFormSuccess] = useState('');
  // PREVENT OVERLAPPING INVESTOR REQUESTS
  const investorRequestInProgress = useRef(false);

  // ==========================================
  // VERIFY ADMIN SESSION AND PROFILE
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const verifyAdmin = async () => {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session) {
          navigate('/admin-login', { replace: true });
          return;
        }

        const { data, error: profileError } =
          await supabase.rpc('get_my_admin_profile');

        if (profileError) {
          throw profileError;
        }

        if (!isMounted) return;

        setAdmin(data);

      } catch (err) {
        console.error('Admin verification error:', err);

        if (isMounted) {
          setError('Admin access could not be verified.');
        }

        await supabase.auth.signOut();
        navigate('/admin-login', { replace: true });

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    verifyAdmin();

    // LISTEN FOR AUTHENTICATION CHANGES
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate('/admin-login', { replace: true });
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  // ==========================================
  // FETCH OVERVIEW STATISTICS
  // ==========================================

  const fetchOverview = useCallback(async () => {
    setOverviewLoading(true);
    setOverviewError('');

    try {
      const { data, error: overviewFetchError } =
        await supabase.rpc('get_admin_overview');

      if (overviewFetchError) {
        throw overviewFetchError;
      }

      setOverview(data);

    } catch (err) {
      console.error('Overview fetch error:', err);
      setOverviewError('Unable to load event statistics.');

    } finally {
      setOverviewLoading(false);
    }
  }, []);

  // ==========================================
  // FETCH REGISTERED TEAMS
  // ==========================================

  const fetchTeams = useCallback(async () => {
    setTeamsLoading(true);
    setTeamsError('');

    try {
      const { data, error: teamsFetchError } =
        await supabase.rpc('get_admin_teams');

      if (teamsFetchError) {
        throw teamsFetchError;
      }

      setTeams(data || []);
      setSelectedTeam(null);

    } catch (err) {
      console.error('Teams fetch error:', err);
      setTeamsError('Unable to load registered teams.');

    } finally {
      setTeamsLoading(false);
    }
  }, []);

  // ==========================================
  // FETCH REGISTERED INVESTORS
  // ==========================================

  const fetchInvestors = useCallback(async () => {
    if (investorRequestInProgress.current) return;

    investorRequestInProgress.current = true;
    setInvestorsLoading(true);
    setInvestorsError('');

    try {
      const { data, error: investorsFetchError } =
        await supabase.rpc('get_admin_investors');

      if (investorsFetchError) {
        throw investorsFetchError;
      }

      console.log('Investor RPC data:', data);

      setInvestors(data || []);

    } catch (err) {
      console.error('Investors fetch error:', err);

      setInvestorsError(
        'Unable to refresh investor data. Please try again.'
      );

    } finally {
      investorRequestInProgress.current = false;
      setInvestorsLoading(false);
    }
  }, []);
  // FETCH INVESTMENT RECORDS
const fetchInvestments = useCallback(async () => {
  setInvestmentsLoading(true);
  setInvestmentsError('');

  try {
    const { data, error: investmentsFetchError } =
      await supabase.rpc('get_admin_investments');

    if (investmentsFetchError) {
      throw investmentsFetchError;
    }

    console.log('Investment RPC data:', data);

    setInvestments(data || []);

  } catch (err) {
    console.error('Investments fetch error:', err);
    setInvestmentsError(
      'Unable to load investment records. Please try again.'
    );

  } finally {
    setInvestmentsLoading(false);
  }
}, []);
// SELECT INVESTOR AND LOAD EXISTING INVESTMENT
const handleInvestorSelect = (investorId) => {
  setSelectedInvestorId(investorId);

  const existingInvestment = investments.find(
    (item) => item.investor_id === investorId
  );

  setSelectedTeamId(existingInvestment?.team_id || '');
  setInvestmentAmount(
    existingInvestment ? String(existingInvestment.amount) : ''
  );
  setChequeNumber(existingInvestment?.cheque_number || '');
  setChequeReceived(Boolean(existingInvestment?.received_at));

  setInvestmentFormError('');
  setInvestmentFormSuccess('');
};

// SAVE OR UPDATE INVESTMENT
const handleSaveInvestment = async (e) => {
  e.preventDefault();

  setInvestmentFormError('');
  setInvestmentFormSuccess('');

  const amount = Number(investmentAmount);

  if (!selectedInvestorId || !selectedTeamId) {
    setInvestmentFormError('Please select an investor and a startup team.');
    return;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    setInvestmentFormError('Please enter a valid investment amount.');
    return;
  }

  if (chequeReceived && !chequeNumber.trim()) {
    setInvestmentFormError(
      'Please enter the cheque number before confirming receipt.'
    );
    return;
  }

  const existingInvestment = investments.find(
    (item) => item.investor_id === selectedInvestorId
  );

  setSavingInvestment(true);

  try {
    const now = new Date().toISOString();

    const investmentData = {
      investor_id: selectedInvestorId,
      team_id: selectedTeamId,
      amount,
      cheque_number: chequeNumber.trim() || null,
      received_at: chequeReceived
        ? existingInvestment?.received_at || now
        : null,
      recorded_by: admin.id,
      updated_at: now,
    };

    const { error: saveError } = await supabase
      .from('investments')
      .upsert(investmentData, {
        onConflict: 'investor_id',
      });

    if (saveError) {
      throw saveError;
    }

    setInvestmentFormSuccess(
      existingInvestment
        ? 'Investment updated successfully.'
        : 'Investment recorded successfully.'
    );

    await fetchInvestments();

    setSelectedInvestorId('');
    setSelectedTeamId('');
    setInvestmentAmount('');
    setChequeNumber('');
    setChequeReceived(false);

  } catch (err) {
    console.error('Investment save error:', err);

    setInvestmentFormError(
      err.message || 'Unable to save investment. Please try again.'
    );

  } finally {
    setSavingInvestment(false);
  }
};

  // ==========================================
  // LOAD OVERVIEW
  // ==========================================

  useEffect(() => {
    if (admin && activeSection === 'overview') {
      fetchOverview();
    }
  }, [admin, activeSection, fetchOverview]);

  // ==========================================
  // LOAD TEAMS
  // ==========================================

  useEffect(() => {
    if (admin && activeSection === 'teams') {
      fetchTeams();
    }
  }, [admin, activeSection, fetchTeams]);

  // ==========================================
  // LOAD INVESTORS
  // ==========================================

  useEffect(() => {
    if (admin && activeSection === 'investors') {
      fetchInvestors();
    }
  }, [admin, activeSection, fetchInvestors]);
// LOAD INVESTMENTS WHEN ADMIN OPENS INVESTMENT MANAGEMENT
useEffect(() => {
  if (admin && activeSection === 'investments') {
    fetchInvestments();
  }
}, [admin, activeSection, fetchInvestments]);
// LOAD INVESTMENT DATA AND FORM OPTIONS
useEffect(() => {
  if (admin && activeSection === 'investments') {
    fetchInvestments();

    if (investors.length === 0) {
      fetchInvestors();
    }

    if (teams.length === 0) {
      fetchTeams();
    }
  }
}, [
  admin,
  activeSection,
  fetchInvestments,
  fetchInvestors,
  fetchTeams,
  investors.length,
  teams.length,
]);
  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = async () => {
    const { error: logoutError } =
      await supabase.auth.signOut();

    if (logoutError) {
      setError('Unable to log out. Please try again.');
      return;
    }

    navigate('/admin-login', { replace: true });
  };

  // ==========================================
  // NAVIGATION ITEMS
  // ==========================================

  const navigationItems = [
    { id: 'overview', label: 'Overview', icon: '◈' },
    { id: 'teams', label: 'Teams', icon: '♧' },
    { id: 'investors', label: 'Investors', icon: '♙' },
    { id: 'investments', label: 'Investments', icon: '₹' },
    { id: 'leaderboard', label: 'Leaderboard', icon: '♛' },
  ];

  // ==========================================
  // FILTER TEAMS
  // ==========================================

  const filteredTeams = teams.filter((team) =>
    team.team_name
      ?.toLowerCase()
      .includes(teamSearch.trim().toLowerCase())
  );

  // ==========================================
  // FILTER INVESTORS
  // ==========================================

  const filteredInvestors = investors.filter((investor) => {
    const search = investorSearch.trim().toLowerCase();

    return (
      investor.full_name?.toLowerCase().includes(search) ||
      investor.email?.toLowerCase().includes(search)
    );
  });
  const filteredInvestments = investments.filter((investment) => {
  const search = investmentSearch.trim().toLowerCase();

  return (
    investment.investor_name?.toLowerCase().includes(search) ||
    investment.investor_email?.toLowerCase().includes(search) ||
    investment.team_name?.toLowerCase().includes(search) ||
    investment.cheque_number?.toLowerCase().includes(search)
  );
});

  // ==========================================
  // SECTION TITLE
  // ==========================================

  const getSectionTitle = () => {
    const section = navigationItems.find(
      (item) => item.id === activeSection
    );

    return section?.label || 'Overview';
  };

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="admin-dashboard-loading">
        Verifying administrator access...
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="admin-dashboard-loading">
        {error || 'Admin access unavailable.'}
      </div>
    );
  }

  // ==========================================
  // MAIN DASHBOARD
  // ==========================================

  return (
    <div className="admin-dashboard-layout">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">

        <div className="admin-sidebar-brand">
          <span className="admin-brand-mark">IIC</span>

          <div>
            <h2>STCET</h2>
            <p>ADMINISTRATION</p>
          </div>
        </div>

        <div className="admin-sidebar-label">
          MAIN MENU
        </div>

        <nav className="admin-sidebar-nav">
          {navigationItems.map((item) => (
            <button
              key={item.id}
              className={
                activeSection === item.id
                  ? 'admin-nav-item active'
                  : 'admin-nav-item'
              }
              onClick={() => {
                if (item.id === 'leaderboard') {
                  navigate('/leaderboard');
                  return;
                }

                setActiveSection(item.id);
              }}
            >
              <span className="admin-nav-icon">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* ADMIN PROFILE AND LOGOUT */}
        <div className="admin-sidebar-bottom">

          <div className="admin-profile-mini">
            <div className="admin-avatar">
              {admin.full_name?.charAt(0)?.toUpperCase()}
            </div>

            <div className="admin-profile-info">
              <strong>{admin.full_name}</strong>
              <span>{admin.role.replace('_', ' ')}</span>
            </div>
          </div>

          <button
            className="admin-logout-button"
            onClick={handleLogout}
          >
            <span>↗</span> Logout
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main-content">

        {/* TOPBAR */}
        <header className="admin-topbar">

          <div>
            <p className="admin-breadcrumb">
              IIC · STCET / ADMIN
            </p>

            <h1>{getSectionTitle()}</h1>
          </div>

          <div className="admin-topbar-user">
            <span className="admin-online-dot"></span>
            {admin.full_name}
          </div>

        </header>

        <section className="admin-content-area">

          {/* ================================== */}
          {/* OVERVIEW SECTION */}
          {/* ================================== */}

          {activeSection === 'overview' && (
            <div className="admin-welcome-panel">

              <span className="admin-panel-eyebrow">
                ADMINISTRATION PORTAL
              </span>

              <h2>
                Welcome back, {admin.full_name}!
              </h2>

              <p>
                Manage startup registrations, investors,
                investments and event rankings from one place.
              </p>

              {overviewLoading ? (

                <div className="admin-overview-placeholder">
                  Loading event statistics...
                </div>

              ) : overviewError ? (

                <div className="admin-overview-placeholder">
                  <p>{overviewError}</p>

                  <button
                    className="admin-primary-button"
                    onClick={fetchOverview}
                  >
                    Retry
                  </button>
                </div>

              ) : overview ? (

                <>
                  {/* STATISTICS CARDS */}
                  <div className="admin-stats-grid">

                    <div className="admin-stat-card">
                      <span className="admin-stat-label">
                        Registered Teams
                      </span>

                      <h3>{overview.total_teams}</h3>

                      <span className="admin-stat-icon">♧</span>
                    </div>

                    <div className="admin-stat-card">
                      <span className="admin-stat-label">
                        Registered Investors
                      </span>

                      <h3>{overview.total_investors}</h3>

                      <span className="admin-stat-icon">♙</span>
                    </div>

                    <div className="admin-stat-card">
                      <span className="admin-stat-label">
                        Investment Records
                      </span>

                      <h3>{overview.total_investment_records}</h3>

                      <span className="admin-stat-icon">₹</span>
                    </div>

                    <div className="admin-stat-card">
                      <span className="admin-stat-label">
                        Confirmed Investments
                      </span>

                      <h3>{overview.confirmed_investments}</h3>

                      <span className="admin-stat-icon">✓</span>
                    </div>

                  </div>

                  {/* TOTAL CONFIRMED INVESTMENT */}
                  <div className="admin-total-investment-card">

                    <span>
                      Total Confirmed Investment
                    </span>

                    <h2>
                      {Number(
                        overview.confirmed_investment_total || 0
                      ).toLocaleString('en-IN', {
                        style: 'currency',
                        currency: 'INR',
                        maximumFractionDigits: 2,
                      })}
                    </h2>

                    <p>
                      Based only on investments with received cheques.
                    </p>

                  </div>

                  <button
                    className="admin-primary-button"
                    onClick={fetchOverview}
                    disabled={overviewLoading}
                  >
                    Refresh Statistics
                  </button>

                </>

              ) : null}

            </div>
          )}

          {/* ================================== */}
          {/* TEAM MANAGEMENT */}
          {/* ================================== */}

          {activeSection === 'teams' && (
            <div className="admin-teams-section">

              {/* HEADER */}
              <div className="admin-teams-header">

                <div>
                  <h2>Registered Startup Teams</h2>

                  <p>
                    Manage team registrations and view member information.
                  </p>
                </div>

                <button
                  className="admin-primary-button"
                  onClick={fetchTeams}
                  disabled={teamsLoading}
                >
                  {teamsLoading ? 'Refreshing...' : 'Refresh Teams'}
                </button>

              </div>

              {/* TEAM SUMMARY */}
              <div className="admin-teams-summary">

                <div>
                  <span>Total Teams</span>
                  <strong>{teams.length}</strong>
                </div>

                <div>
                  <span>Regular Registrations</span>

                  <strong>
                    {teams.filter((team) => !team.is_test).length}
                  </strong>
                </div>

                <div>
                  <span>Test Registrations</span>

                  <strong>
                    {teams.filter((team) => team.is_test).length}
                  </strong>
                </div>

              </div>

              {/* TEAM SEARCH */}
              <input
                type="text"
                className="admin-team-search"
                placeholder="Search teams by name..."
                value={teamSearch}
                onChange={(e) => setTeamSearch(e.target.value)}
              />

              {/* TEAM LOADING */}
              {teamsLoading ? (

                <div className="admin-section-placeholder">
                  Loading registered teams...
                </div>

              ) : teamsError ? (

                <div className="admin-section-placeholder">
                  <p>{teamsError}</p>

                  <button
                    className="admin-primary-button"
                    onClick={fetchTeams}
                  >
                    Try Again
                  </button>
                </div>

              ) : filteredTeams.length === 0 ? (

                <div className="admin-section-placeholder">
                  <h3>No Teams Found</h3>

                  <p>
                    {teams.length === 0
                      ? 'No teams have registered yet.'
                      : 'No teams match your search.'}
                  </p>
                </div>

              ) : (

                /* TEAM CARDS */
                <div className="admin-teams-list">

                  {filteredTeams.map((team) => (
                    <div
                      className="admin-team-card"
                      key={team.team_id}
                    >

                      <div className="admin-team-card-top">

                        <div>
                          <h3>{team.team_name}</h3>

                          <p>
                            {team.category_name || 'No category assigned'}
                          </p>
                        </div>

                        {team.is_test && (
                          <span className="admin-test-badge">
                            TEST
                          </span>
                        )}

                      </div>

                      <div className="admin-team-meta">

                        <span>
                          Status: {team.registration_status}
                        </span>

                        <span>
                          Members: {team.members?.length || 0}
                        </span>

                      </div>

                      <div className="admin-team-card-bottom">

                        <span>
                          Registered:{' '}
                          {team.created_at
                            ? new Date(team.created_at)
                                .toLocaleDateString('en-IN')
                            : 'Unavailable'}
                        </span>

                        <button
                          className="admin-view-team-button"
                          onClick={() =>
                            setSelectedTeam(
                              selectedTeam?.team_id === team.team_id
                                ? null
                                : team
                            )
                          }
                        >
                          {selectedTeam?.team_id === team.team_id
                            ? 'Hide Members'
                            : 'View Members'}
                        </button>

                      </div>

                      {/* TEAM MEMBER DETAILS */}
                      {selectedTeam?.team_id === team.team_id && (

                        <div className="admin-team-members">

                          <h4>Team Members</h4>

                          {team.members?.length > 0 ? (

                            team.members.map((member, index) => (
                              <div
                                className="admin-team-member"
                                key={`${team.team_id}-${index}`}
                              >

                                <div className="admin-member-number">
                                  {index + 1}
                                </div>

                                <div className="admin-member-info">

                                  <strong>{member.full_name}</strong>

                                  <span>{member.email}</span>

                                  <span>
                                    Department:{' '}
                                    {member.department || 'Not provided'}
                                  </span>

                                </div>

                                {index === 0 && (
                                  <span className="admin-leader-badge">
                                    Team Leader
                                  </span>
                                )}

                              </div>
                            ))

                          ) : (

                            <p>No member information available.</p>

                          )}

                        </div>

                      )}

                    </div>
                  ))}

                </div>

              )}

            </div>
          )}

          {/* ================================== */}
          {/* INVESTOR MANAGEMENT */}
          {/* ================================== */}

          {activeSection === 'investors' && (
            <div className="admin-investors-section">

              {/* HEADER */}
              <div className="admin-investors-header">

                <div>
                  <h2>Registered Investors</h2>

                  <p>
                    Manage registered investors and monitor their investment status.
                  </p>
                </div>

                <button
                  className="admin-primary-button"
                  onClick={fetchInvestors}
                  disabled={investorsLoading}
                >
                  {investorsLoading
                    ? 'Refreshing...'
                    : 'Refresh Investors'}
                </button>

              </div>

              {/* INVESTOR SUMMARY */}
              <div className="admin-investors-summary">

                <div>
                  <span>Total Investors</span>
                  <strong>{investors.length}</strong>
                </div>

                <div>
                  <span>With Investment Records</span>

                  <strong>
                    {investors.filter(
                      (investor) => investor.has_investment
                    ).length}
                  </strong>
                </div>

                <div>
                  <span>Without Investment Records</span>

                  <strong>
                    {investors.filter(
                      (investor) => !investor.has_investment
                    ).length}
                  </strong>
                </div>

              </div>

              {/* INVESTOR SEARCH */}
              <input
                type="text"
                className="admin-investor-search"
                placeholder="Search by investor name or email..."
                value={investorSearch}
                onChange={(e) => setInvestorSearch(e.target.value)}
              />

              {/* INITIAL LOADING */}
              {investorsLoading && investors.length === 0 ? (

                <div className="admin-section-placeholder">
                  Loading registered investors...
                </div>

              ) : investors.length > 0 ? (

                <>

                  {/* REFRESH ERROR - KEEP PREVIOUS DATA VISIBLE */}
                  {investorsError && (
                    <p className="admin-investor-error">
                      {investorsError}
                    </p>
                  )}

                  {/* SEARCH RESULTS */}
                  {filteredInvestors.length === 0 ? (

                    <div className="admin-section-placeholder">
                      <h3>No Investors Found</h3>
                      <p>No investors match your search.</p>
                    </div>

                  ) : (

                    /* SINGLE INVESTOR TABLE */
                    <div className="admin-investors-table-wrapper">

                      <table className="admin-investors-table">

                        <thead>
                          <tr>
                            <th>Investor</th>
                            <th>Email Address</th>
                            <th>Registration Date</th>
                            <th>Investment Status</th>
                          </tr>
                        </thead>

                        <tbody>

                          {filteredInvestors.map((investor) => (
                            <tr key={investor.investor_id}>

                              {/* INVESTOR NAME */}
                              <td>
                                <div className="admin-investor-name">

                                  <div className="admin-investor-avatar">
                                    {investor.full_name
                                      ?.charAt(0)
                                      ?.toUpperCase()}
                                  </div>

                                  <strong>{investor.full_name}</strong>

                                </div>
                              </td>

                              {/* EMAIL */}
                              <td>{investor.email}</td>

                              {/* REGISTRATION DATE */}
                              <td>
                                {investor.registered_at
                                  ? new Date(
                                      investor.registered_at
                                    ).toLocaleDateString('en-IN')
                                  : 'Unavailable'}
                              </td>

                              {/* INVESTMENT STATUS */}
                              <td>
                                <span
                                  className={
                                    investor.has_investment
                                      ? 'admin-investment-status invested'
                                      : 'admin-investment-status not-invested'
                                  }
                                >
                                  {investor.has_investment
                                    ? 'Investment Recorded'
                                    : 'No Investment'}
                                </span>
                              </td>

                            </tr>
                          ))}

                        </tbody>

                      </table>

                    </div>

                  )}

                </>

              ) : investorsError ? (

                <div className="admin-section-placeholder">
                  <p>{investorsError}</p>

                  <button
                    className="admin-primary-button"
                    onClick={fetchInvestors}
                  >
                    Try Again
                  </button>
                </div>

              ) : (

                <div className="admin-section-placeholder">
                  <h3>No Investors Found</h3>
                  <p>No investors have registered yet.</p>
                </div>

              )}

            </div>
          )}

          {/* ================================== */}
          {/* INVESTMENT MANAGEMENT PLACEHOLDER */}
          {/* ================================== */}

          
{/* INVESTMENT MANAGEMENT SECTION */}
{activeSection === 'investments' && (
  <div className="admin-investments-section">

    {/* HEADER */}
    <div className="admin-investments-header">
      <div>
        <h2>Investment Management</h2>
        <p>
          Record investments, manage cheque details and confirm receipts.
        </p>
      </div>

      <button
        className="admin-primary-button"
        onClick={fetchInvestments}
        disabled={investmentsLoading}
      >
        {investmentsLoading ? 'Refreshing...' : 'Refresh Investments'}
      </button>
    </div>

    {/* SUMMARY CARDS */}
    <div className="admin-investments-summary">

      <div>
        <span>Total Records</span>
        <strong>{investments.length}</strong>
      </div>

      <div>
        <span>Confirmed Cheques</span>
        <strong>
          {investments.filter((item) => item.received_at).length}
        </strong>
      </div>

      <div>
        <span>Pending Cheques</span>
        <strong>
          {investments.filter((item) => !item.received_at).length}
        </strong>
      </div>

    </div>

    {/* CONFIRMED INVESTMENT TOTAL */}
    <div className="admin-investment-total-card">
      <span>Total Confirmed Investment</span>

      <h2>
        {investments
          .filter((item) => item.received_at)
          .reduce((total, item) => total + Number(item.amount || 0), 0)
          .toLocaleString('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2,
          })}
      </h2>

      <p>Only cheque receipts confirmed by the council are counted.</p>
    </div>

    {/* RECORD / UPDATE FORM */}
    <div className="admin-investment-form-card">

      <div className="admin-investment-form-heading">
        <h3>Record / Update Investment</h3>
        <p>
          Select an investor to create a new record or load their existing record.
        </p>
      </div>

      <form onSubmit={handleSaveInvestment}>

        <div className="admin-investment-form-grid">

          {/* INVESTOR */}
          <div className="admin-investment-field">
            <label htmlFor="investment-investor">
              Select Investor
            </label>

            <select
              id="investment-investor"
              value={selectedInvestorId}
              onChange={(e) => handleInvestorSelect(e.target.value)}
              required
            >
              <option value="">Choose an investor</option>

              {investors.map((investor) => (
                <option
                  key={investor.investor_id}
                  value={investor.investor_id}
                >
                  {investor.full_name} — {investor.email}
                </option>
              ))}
            </select>

            {investorsLoading && (
              <small>Loading investors...</small>
            )}
          </div>

          {/* TEAM */}
          <div className="admin-investment-field">
            <label htmlFor="investment-team">
              Select Startup Team
            </label>

            <select
              id="investment-team"
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              required
            >
              <option value="">Choose a startup team</option>

              {teams.map((team) => (
                <option
                  key={team.team_id}
                  value={team.team_id}
                >
                  {team.team_name}
                  {team.is_test ? ' (TEST)' : ''}
                </option>
              ))}
            </select>

            {teamsLoading && (
              <small>Loading teams...</small>
            )}
          </div>

          {/* AMOUNT */}
          <div className="admin-investment-field">
            <label htmlFor="investment-amount">
              Investment Amount (₹)
            </label>

            <input
              id="investment-amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter investment amount"
              value={investmentAmount}
              onChange={(e) => setInvestmentAmount(e.target.value)}
              required
            />
          </div>

          {/* CHEQUE NUMBER */}
          <div className="admin-investment-field">
            <label htmlFor="investment-cheque">
              Cheque Number
            </label>

            <input
              id="investment-cheque"
              type="text"
              placeholder="Enter cheque number"
              value={chequeNumber}
              onChange={(e) => setChequeNumber(e.target.value)}
            />
          </div>

        </div>

        {/* CHEQUE CONFIRMATION */}
        <label className="admin-cheque-confirmation">
          <input
            type="checkbox"
            checked={chequeReceived}
            onChange={(e) => setChequeReceived(e.target.checked)}
          />

          <span>
            I confirm that the physical cheque has been received by the council.
          </span>
        </label>

        {investmentFormError && (
          <p className="admin-investment-form-error">
            {investmentFormError}
          </p>
        )}

        {investmentFormSuccess && (
          <p className="admin-investment-form-success">
            {investmentFormSuccess}
          </p>
        )}

        <button
          type="submit"
          className="admin-primary-button"
          disabled={savingInvestment || investorsLoading || teamsLoading}
        >
          {savingInvestment ? 'Saving...' : 'Save Investment'}
        </button>

      </form>
    </div>

    {/* INVESTMENT RECORDS */}
    <div className="admin-investment-records">

      <div className="admin-investment-records-heading">
        <h3>Investment Records</h3>
        <p>Review and update existing investment records.</p>
      </div>

      <input
        type="text"
        className="admin-investment-search"
        placeholder="Search by investor, team or cheque number..."
        value={investmentSearch}
        onChange={(e) => setInvestmentSearch(e.target.value)}
      />

      {investmentsLoading && investments.length === 0 ? (

        <div className="admin-section-placeholder">
          Loading investment records...
        </div>

      ) : investmentsError ? (

        <div className="admin-section-placeholder">
          <p>{investmentsError}</p>

          <button
            className="admin-primary-button"
            onClick={fetchInvestments}
          >
            Try Again
          </button>
        </div>

      ) : filteredInvestments.length === 0 ? (

        <div className="admin-section-placeholder">
          <h3>No Investment Records Found</h3>

          <p>
            {investments.length === 0
              ? 'No investments have been recorded yet. Use the form above to record the first investment.'
              : 'No investment records match your search.'}
          </p>
        </div>

      ) : (

        <div className="admin-investment-table-wrapper">

          <table className="admin-investment-table">

            <thead>
              <tr>
                <th>Investor</th>
                <th>Startup Team</th>
                <th>Amount</th>
                <th>Cheque Number</th>
                <th>Receipt Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredInvestments.map((investment) => (

                <tr key={investment.investment_id}>

                  <td>
                    <strong>{investment.investor_name}</strong>
                    <small>{investment.investor_email}</small>
                  </td>

                  <td>{investment.team_name}</td>

                  <td>
                    {Number(investment.amount).toLocaleString('en-IN', {
                      style: 'currency',
                      currency: 'INR',
                      maximumFractionDigits: 2,
                    })}
                  </td>

                  <td>{investment.cheque_number || 'Not entered'}</td>

                  <td>
                    <span
                      className={
                        investment.received_at
                          ? 'admin-cheque-status received'
                          : 'admin-cheque-status pending'
                      }
                    >
                      {investment.received_at
                        ? 'Cheque Received'
                        : 'Pending'}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="admin-edit-investment-button"
                      onClick={() =>
                        handleInvestorSelect(investment.investor_id)
                      }
                    >
                      Edit
                    </button>
                  </td>

                </tr>

              ))}
            </tbody>

          </table>

        </div>

      )}

    </div>

  </div>
)}

          {/* ================================== */}

        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
