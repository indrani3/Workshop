
import './Hero.css';
import startupImage from '../assets/startup-illustration.png';

function Hero() {
  return (
    <section className="hero-section" id="home">

      {/* Left content */}
      <div className="hero-content">

        <span className="hero-label">
          IIC-STCET PRESENTS
        </span>

        <h1>
          Workshop: Effective Sales and
          Marketing Strategies for Start-ups
        </h1>

        <p>
          Discover effective sales and marketing
          strategies for start-ups.
        </p>

       <div className="event-details">
  <span>📅 10 December 2026</span>
  <span>🕒 2:30 PM</span>
  <span>📍 Seminar Room</span>
</div>
        <a href="#register" className="hero-button">
          Register Your Team →
        </a>

      </div>

      {/* Right illustration */}
      <div className="hero-illustration">

        <div className="hero-visual">
          <img
            src={startupImage}
            alt="Startup growth, innovation and marketing illustration"
          />
        </div>

      </div>

    </section>
  );
}

export default Hero;
