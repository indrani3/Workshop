
import './Guidelines.css';

function Guidelines() {
  return (
    <section className="guidelines-section" id="guidelines">
      <div className="guidelines-heading">
        <span className="guidelines-label">HOW IT WORKS</span>
        <h2>Event <span>Guidelines</span></h2>
        <p>
          Understand the participation rules and investment process
          before entering the startup pitch competition.
        </p>
      </div>

      <div className="guidelines-content">
        <div className="guideline-card">
          <span className="guideline-number">01</span>
          <h3>Team Formation</h3>
          <p>Each team must consist of exactly 3 members.</p>
        </div>

        <div className="guideline-card">
          <span className="guideline-number">02</span>
          <h3>Limited Participation</h3>
          <p>A maximum of 10 teams can register for the competition.</p>
        </div>

        <div className="guideline-card">
          <span className="guideline-number">03</span>
          <h3>Investor Participation</h3>
          <p>A total of 25 investors will participate in the competition.</p>
        </div>

        <div className="guideline-card">
          <span className="guideline-number">04</span>
          <h3>Investment Rule</h3>
          <p>Each investor can invest in only one team.</p>
        </div>

        <div className="guideline-card">
          <span className="guideline-number">05</span>
          <h3>Leaderboard</h3>
          <p>Teams will be ranked according to their total investment amount.</p>
        </div>

        <div className="guideline-card">
          <span className="guideline-number">06</span>
          <h3>Categories</h3>
          <p>Startup categories will be announced by the IIC council.</p>
        </div>
      </div>
    </section>
  );
}

export default Guidelines;
