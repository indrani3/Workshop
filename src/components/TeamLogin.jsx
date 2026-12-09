
import { useState } from 'react';
import './TeamLogin.css';

function TeamLogin() {
  const [teamName, setTeamName] = useState('');
  const [teamId, setTeamId] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();

    setErrorMessage('');

    // Authentication will be connected to Supabase next.
    setErrorMessage('Team login authentication is not connected yet.');
  };

  return (
    <section className="team-login-section" id="team-login">
      <div className="team-login-container">

        <div className="team-login-heading">
          <span className="team-login-label">
            IIC-STCET STARTUP TEAM PORTAL
          </span>

          <h2>
            Welcome, <span>Startup Teams</span>
          </h2>

          <p>
            Already registered? Log in to access your team's
            dashboard and track your competition progress.
          </p>
        </div>

        <div className="team-login-card">

          <div className="team-login-form-content">
            <h3>Team Login</h3>
            <p>Enter your registered team credentials.</p>

            <form onSubmit={handleLogin} className="team-login-form">

              <div className="team-login-form-group">
                <label htmlFor="team-login-name">
                  Registered Team Name
                </label>

                <input
                  id="team-login-name"
                  type="text"
                  placeholder="Enter your registered team name"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  required
                />
              </div>

              <div className="team-login-form-group">
                <label htmlFor="team-login-id">
                  Unique Team ID
                </label>

                <input
                  id="team-login-id"
                  type="text"
                  placeholder="Enter your Team ID"
                  value={teamId}
                  onChange={(e) => setTeamId(e.target.value)}
                  required
                />
              </div>

              {errorMessage && (
                <p className="team-login-error">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                className="team-login-submit"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login to Dashboard'}
              </button>

            </form>
          </div>

        </div>
      </div>
    </section>
  );
}

export default TeamLogin;
