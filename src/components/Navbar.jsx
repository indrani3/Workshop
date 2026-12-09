
import './Navbar.css';

function Navbar() {
  return (
    <nav className="navbar">

      {/* WEBSITE BRANDING */}
      <div className="navbar-logo">
        <span className="logo-icon">IIC</span>

        <div>
          <h2>IIC-STCET</h2>
          <p>Innovation & Incubation Cell</p>
        </div>
      </div>

      {/* NAVIGATION LINKS */}
      <div className="nav-links">
        <a href="#home">Home</a>
        <a href="#about">About</a>
        <a href="#categories">Categories</a>
        <a href="#guidelines">Guidelines</a>
        <a href="#investor-portal">Investor Portal</a>

        {/* PUBLIC LEADERBOARD */}
        <a href="/leaderboard" className="nav-leaderboard">
          Leaderboard
        </a>
      </div>

      {/* ADMIN LOGIN */}
      <a href="/admin-login" className="nav-admin-login">
        Admin Login
      </a>

    </nav>
  );
}

export default Navbar;
