import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Landing.css';

const navLinks = [
  { label: 'Overview', href: '#overview' },
  { label: 'Features', href: '#features' },
  { label: 'Workflow', href: '#howitworks' },
  { label: 'Contact', href: '#cta' }
];

const tickerItems = [
  'Web Development',
  'Data Science',
  'UI/UX Design',
  'Machine Learning',
  'Product Management',
  'Digital Marketing',
  'Python & AI',
  'Business Strategy',
  'Cloud Computing',
  'Cybersecurity'
];

const stats = [
  { value: '2M+', label: 'Active Learners' },
  { value: '12K', label: 'Expert Courses' },
  { value: '98%', label: 'Satisfaction Rate' },
  { value: '500+', label: 'Industry Mentors' }
];

const features = [
  {
    icon: '🔥',
    title: 'Role Management Automation',
    text: 'Create, edit, and assign roles quickly with a clean permission structure that reduces manual overhead.'
  },
  {
    icon: '🎯',
    title: 'Task Assignment Controls',
    text: 'Distribute work, monitor status, and keep teams aligned with intelligent task routing for every role.'
  },
  {
    icon: '⚡',
    title: 'Approval Workflows',
    text: 'Move decisions forward with built-in approvals, notifications, and manager review queues.'
  },
  {
    icon: '🏆',
    title: 'Secure Access Policies',
    text: 'Protect sensitive actions with role-based access, secure tokens, and audit-ready controls.'
  },
  {
    icon: '👥',
    title: 'Team Collaboration',
    text: 'Give teams a shared workspace for tasks, updates, and transparent progress across managers and users.'
  },
  {
    icon: '📊',
    title: 'Activity Dashboards',
    text: 'Track task velocity, approvals, and user activity through clean reports designed for decision makers.'
  }
];

const pathSteps = [
  {
    number: '01',
    title: 'Define roles & teams',
    text: 'Set up the exact role structure your organization needs, from user to admin access.'
  },
  {
    number: '02',
    title: 'Assign work instantly',
    text: 'Create tasks, assign owners, and monitor status in real time across every team.'
  },
  {
    number: '03',
    title: 'Track progress clearly',
    text: 'See approvals, pending work, and completed items with a dashboard that keeps managers informed.'
  }
];

const Landing = () => {
  const cursorRef = useRef(null);
  const ringRef = useRef(null);
  const animationFrameRef = useRef(null);
  const navigate = useNavigate();
  const [isGoing, setIsGoing] = useState(false);
  const [weather, setWeather] = useState(null);
  function goToLogin() {
    if (isGoing)
      return;

    setIsGoing(true);

    setTimeout(() => {
      navigate('/login');
    }, 1350);
  }

  const handleContactClick = (event) => {
    event.preventDefault();
    alert('neeku endhuku');
  };

  useEffect(() => {
    const cursor = cursorRef.current;
    const ring = ringRef.current;
    let mx = 0;
    let my = 0;
    let rx = 0;
    let ry = 0;

    const handleMouseMove = (event) => {
      mx = event.clientX;
      my = event.clientY;
      if (cursor) {
        cursor.style.transform = `translate(${mx - 7}px, ${my - 7}px)`;
      }
    };

    const animRing = () => {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      if (ring) {
        ring.style.transform = `translate(${rx - 19}px, ${ry - 19}px)`;
      }
      animationFrameRef.current = requestAnimationFrame(animRing);
    };

    document.addEventListener('mousemove', handleMouseMove);
    animRing();

    const interactiveElements = Array.from(document.querySelectorAll('button, a, input'));
    const listeners = [];

    interactiveElements.forEach((el) => {
      const handleEnter = () => {
        if (cursor) cursor.style.transform = `translate(${mx - 7}px, ${my - 7}px) scale(2)`;
        if (ring) ring.style.opacity = '1';
      };
      const handleLeave = () => {
        if (cursor) cursor.style.transform = `translate(${mx - 7}px, ${my - 7}px)`;
        if (ring) ring.style.opacity = '0.6';
      };
      el.addEventListener('mouseenter', handleEnter);
      el.addEventListener('mouseleave', handleLeave);
      listeners.push(() => {
        el.removeEventListener('mouseenter', handleEnter);
        el.removeEventListener('mouseleave', handleLeave);
      });
    });

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      listeners.forEach((remove) => remove());
    };
  }, []);
  useEffect(() => {
  const fetchWeather = async () => {
    try {
      const apiKey = "c42c60ae8f65100bcb62d147879dfb1a"; // Replace with your OpenWeatherMap API key

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;

          const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=Guntur,Andhra Pradesh,IN&appid=${apiKey}&units=metric`
          );

          const data = await response.json();

          console.log(data);

        if (data.main) {
  setWeather({
    city: data.name,
    temp: data.main.temp,
    condition: data.weather[0].main,
    humidity: data.main.humidity,
    wind: data.wind.speed,
    icon: data.weather[0].icon,
  });
} else {
  console.log("Weather data failed", data);
}
        },
        (error) => {
          console.log("Location Error:", error);
        }
      );
    } catch (error) {
      console.log("Fetch Error:", error);
    }
  };

  fetchWeather();
}, []);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.12 }
    );

    const elements = document.querySelectorAll('.reveal');
    elements.forEach((element) => observer.observe(element));

    return () => {
      elements.forEach((element) => observer.unobserve(element));
    };
  }, []);

  return (
    <div className={`landing-page ${isGoing ? "is-glass-breaking" : ""}`}>
      <div className="cursor" ref={cursorRef}></div>
      <div className="cursor-ring" ref={ringRef}></div>

      <nav>
        <div className="logo">
          Task<span>Flow</span>
        </div>
        <ul className="nav-links">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                onClick={link.label === 'Contact' ? handleContactClick : undefined}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section id="overview" className="hero">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
        <div className="blob blob-4"></div>
        <div className="weather-widget">
  {weather ? (
    <>
      <div className="weather-top">
        <img
          src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
          alt="weather"
        />

        <div>
          <h2>{weather.temp}°C</h2>
          <p>{weather.condition}</p>
        </div>
      </div>

      <div className="weather-bottom">
        <h3>{weather.city}</h3>

        <div className="weather-extra">
          <span>💧 {weather.humidity}%</span>
          <span>🌬 {weather.wind} km/h</span>
        </div>
      </div>
    </>
  ) : (
    <p>Loading Weather...</p>
  )}
</div>
        <div className="hero-badge">
          <span className="dot"></span>
          Secure access for every role
        </div>

        <h1>
          <span className="line-1">Manage Tasks</span>
          <span className="line-2">and Roles Confidently.</span>
        </h1>

        <p>
          Streamline assignments, approvals, and user permissions in one polished workspace
          designed for teams, managers, and admins.
        </p>

        <div className="hero-actions">
          <button
            className="btn-secondary"
            type="button"
            onClick={() => {
              const target = document.getElementById('howitworks');
              if (target) target.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            ▶ &nbsp;See Workflow
          </button>
        </div>

        <div className="floating-cards">
          <div className="float-card">
            <div className="fc-icon" style={{ background: 'rgba(255,92,0,0.15)' }}>👥</div>
            <div>
              <div className="fc-label">Teams Active</div>
              <div className="fc-value">14</div>
            </div>
          </div>
          <div className="float-card">
            <div className="fc-icon" style={{ background: 'rgba(27,255,107,0.12)' }}>📋</div>
            <div>
              <div className="fc-label">Tasks Today</div>
              <div className="fc-value">68</div>
            </div>
          </div>
          <div className="float-card">
            <div className="fc-icon" style={{ background: 'rgba(0,229,255,0.12)' }}>⏱</div>
            <div>
              <div className="fc-label">Pending Approvals</div>
              <div className="fc-value">12</div>
            </div>
          </div>
          <div className="float-card">
            <div className="fc-icon" style={{ background: 'rgba(255,208,0,0.12)' }}>🔒</div>
            <div>
              <div className="fc-label">Role Types</div>
              <div className="fc-value">3</div>
            </div>
          </div>
        </div>
      </section>

      <div className="ticker-wrap">
        <div className="ticker-track">
          {tickerItems.concat(tickerItems).map((item, index) => (
            <div className="ticker-item" key={`${item}-${index}`}>
              <span className="star">★</span>
              {item}
            </div>
          ))}
        </div>
      </div>

      <div className="stats">
        {stats.map((stat) => (
          <div className="stat-box" key={stat.label}>
            <div className="stat-num">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>

      <section id="features" className="section reveal">
        <div className="section-tag">Why TaskFlow</div>
        <h2 className="section-title">Everything you need<br />to manage work at scale.</h2>
        <p className="section-sub">
          We've redesigned what learning feels like — faster feedback, smarter paths, and a community that
          actually helps.
        </p>

        <div className="features-grid">
          {features.map((feature, index) => (
            <div className={`feat-card c${index + 1}`} key={feature.title}>
              <div className="feat-icon" style={{ background: 'rgba(255,255,255,0.08)' }}>{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="howitworks" className="showcase reveal">
        <div className="showcase-text">
          <div className="section-tag">How It Works</div>
          <h2 className="section-title">From zero to<br />career-ready.</h2>
          <p className="section-sub" style={{ marginBottom: 0 }}>
            Three steps, unlimited growth.
          </p>
          <div className="path-steps">
            {pathSteps.map((step) => (
              <div className="path-step" key={step.number}>
                <span className="step-num">{step.number}</span>
                <div>
                  <div className="step-title">{step.title}</div>
                  <div className="step-desc">{step.text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="showcase-visual">
          <div className="course-card-demo">
            <div className="badge-float">🔥 DBS&DBE Trends</div>
            <div className="ccd-header">🗄️</div>
            <div className="ccd-body">
              <span className="ccd-tag">DBS · DBE</span>
              <div className="ccd-title">DBS & DBE Workflow Insights</div>
              <div className="ccd-meta">Integrated Operations · 12 modules · 24/7</div>
              <div className="progress-bar">
                <div className="progress-fill"></div>
              </div>
              <div className="progress-label">
                <span>Sync Health</span>
                <span>68% Optimized</span>
              </div>
              <div className="avatar-row">
                <div className="av-stack">
                  <div className="av" style={{ background: '#FF5C00' }}>🖥️</div>
                  <div className="av" style={{ background: '#7B2FFF' }}>🧩</div>
                  <div className="av" style={{ background: '#FF2D9B' }}>⚙️</div>
                  <div className="av" style={{ background: '#00E5FF' }}>📡</div>
                </div>
                <div className="av-text">
                  <strong>8,204</strong> active connections
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section" id="cta">
        <div className="blob"></div>
        <div className="cta-inner reveal">
          <div className="section-tag">Get Started Today</div>
          <h2>
            Ready to move your team<br />into a smarter workflow?
          </h2>
          <p>Login now to access your dashboard, assign tasks, and manage roles with control.</p>
          <div className="cta-action-row">
            <button
              className={`btn-primary btn-large run-button ${isGoing ? "is-running" : ""}`}
              type="button"
              onClick={goToLogin}
              disabled={isGoing}
            >
              <span>Let's Go</span>
            </button>
          </div>
        </div>
      </section>

      <footer>
        <div className="footer-logo">Task<span>Flow</span></div>
        <div className="footer-links">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Careers</a>
          <a href="#">Blog</a>
        </div>
        <div className="footer-copy">© 2500030834 M.Abhiram . All rights reserved.</div>
      </footer>

      {isGoing && (
        <div className="glass-break-overlay" aria-hidden="true">
          <div className="glass-crack-lines"></div>
          {Array.from({ length: 10 }).map((_, index) => (
            <span key={index}></span>
          ))}
        </div>
      )}
    </div>
  );
};

export default Landing;
