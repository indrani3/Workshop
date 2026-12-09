
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import './Leaderboard.css';

function Leaderboard() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLeaderboard = async () => {
    setLoading(true);
    setError('');

    const { data, error } = await supabase.rpc(
      'get_public_leaderboard'
    );

    if (error) {
      console.error('Leaderboard error:', error.message);
      setError('Unable to load the leaderboard. Please try again.');
    } else {
      setTeams(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const formatAmount = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);

  return (
    <main className="leaderboard-page">

      <header className="leaderboard-header">
        <div className="leaderboard-brand">
          <span className="leaderboard-logo">IIC</span>
          <div>
            <h2>IIC-STCET</h2>
            <p>Innovation & Incubation Cell</p>
          </div>
        </div>
      </header>

      <section className="leaderboard-container">

        <div className="leaderboard-heading">
          <span className="leaderboard-label">
            STARTUP COMPETITION
          </span>

          <h1>
            Startup <span>Leaderboard</span>
          </h1>

          <p>
            Discover the teams leading the investment competition.
          </p>
        </div>

        <div className="leaderboard-summary">
          <div className="leaderboard-summary-card">
            <span>Registered Teams</span>
            <strong>{teams.length}</strong>
          </div>

          <button
            type="button"
            className="leaderboard-refresh"
            onClick={loadLeaderboard}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : '↻ Refresh'}
          </button>
        </div>

        <div className="leaderboard-card">

          <div className="leaderboard-card-heading">
            <h2>Competition Rankings</h2>
            <span>Ranked by confirmed investment</span>
          </div>

          {loading ? (
            <div className="leaderboard-message">
              Loading leaderboard...
            </div>
          ) : error ? (
            <div className="leaderboard-message leaderboard-error">
              {error}
            </div>
          ) : teams.length === 0 ? (
            <div className="leaderboard-message">
              No registered teams found yet.
            </div>
          ) : (
            <div className="leaderboard-table-wrapper">
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Startup Team</th>
                    <th>Category</th>
                    <th>Total Investment</th>
                  </tr>
                </thead>

                <tbody>
                  {teams.map((team) => (
                    <tr key={team.team_id}>
                      <td>
                        <span className="rank-number">
                          {team.team_rank}
                        </span>
                      </td>

                      <td className="leaderboard-team-name">
                        {team.team_name}
                      </td>

                      <td>{team.category_name || 'Uncategorized'}</td>

                      <td className="investment-amount">
                        {formatAmount(team.total_investment)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

        <p className="leaderboard-note">
          Rankings are based on investments confirmed through
          cheque receipt by the IIC-STCET council.
        </p>

      </section>
    </main>
  );
}

export default Leaderboard;
