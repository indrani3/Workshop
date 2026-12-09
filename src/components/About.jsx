
import './About.css';

function About() {
  return (
    <section className="about-section" id="about">

      <div className="about-heading">
        <span className="about-label">
          ABOUT THE EVENT
        </span>

        <h2>
          Turning Ideas Into
          <span> Opportunities</span>
        </h2>

        <p>
          An initiative by IIC-STCET to encourage
          innovative thinking and help students
          understand effective sales and marketing
          strategies for start-ups.
        </p>
      </div>

      <div className="about-content">

        <div className="about-card">
          <div className="about-icon">01</div>
          <h3>Innovative Thinking</h3>
          <p>
            Explore creative ideas and discover
            opportunities to solve real-world problems.
          </p>
        </div>

        <div className="about-card">
          <div className="about-icon">02</div>
          <h3>Business Strategy</h3>
          <p>
            Understand how sales and marketing
            strategies contribute to start-up growth.
          </p>
        </div>

        <div className="about-card">
          <div className="about-icon">03</div>
          <h3>Pitch Your Ideas</h3>
          <p>
            Present your ideas and communicate
            their potential to an audience.
          </p>
        </div>

      </div>

    </section>
  );
}

export default About;
