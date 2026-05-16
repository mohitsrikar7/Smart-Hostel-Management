import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import '@/styles/landing.css';

const TYPING_WORDS = ['Smart', 'Modern', 'Digital', 'Powerful'];
const barData = [
  { block: 'Block A', occupied: 45, total: 50 },
  { block: 'Block B', occupied: 38, total: 50 },
  { block: 'Block C', occupied: 42, total: 50 },
  { block: 'Block D', occupied: 30, total: 50 },
  { block: 'Block E', occupied: 20, total: 30 },
];
const pieData = [
  { name: 'Open', value: 12 },
  { name: 'In Progress', value: 8 },
  { name: 'Resolved', value: 35 },
];
const PIE_COLORS = ['#ef4444', '#f59e0b', '#22c55e'];

const FEATURES = [
  { icon: '🎓', title: 'Student Management', desc: 'Complete lifecycle management — registration, profile, status tracking and academic records all in one place.', color: 'rgba(99,102,241,0.15)' },
  { icon: '🏠', title: 'Room Allocation', desc: 'Intelligent room assignment with block-wise filtering, occupancy tracking and real-time availability.', color: 'rgba(6,182,212,0.15)' },
  { icon: '📋', title: 'Complaint Tracking', desc: 'End-to-end complaint workflow with priority tagging, status updates and admin resolution notes.', color: 'rgba(239,68,68,0.12)' },
  { icon: '💳', title: 'Fee Management', desc: 'Automated billing, payment tracking, receipt generation and outstanding dues management.', color: 'rgba(245,158,11,0.12)' },
  { icon: '🍽️', title: 'Mess Attendance', desc: 'Daily meal-wise attendance marking with analytics for Breakfast, Lunch and Dinner sessions.', color: 'rgba(34,197,94,0.12)' },
  { icon: '📊', title: 'Analytics Dashboard', desc: 'Live KPI cards, occupancy charts, revenue trends and complaint analytics powered by Recharts.', color: 'rgba(139,92,246,0.15)' },
  { icon: '👮', title: 'Warden Management', desc: 'Assign wardens to blocks, manage shifts and track employment status with ease.', color: 'rgba(236,72,153,0.12)' },
  { icon: '🔔', title: 'Real-time Updates', desc: 'Instant status updates, JWT-secured sessions and responsive UI that keeps everyone informed.', color: 'rgba(99,102,241,0.12)' },
];

const TESTIMONIALS = [
  { name: 'Dr. Priya Sharma', role: 'Hostel Warden, IIT Delhi', text: 'This system transformed how we manage 800+ students. The analytics dashboard alone saves us 3 hours every day.', avatar: 'PS', color: '#6366f1' },
  { name: 'Rahul Mehta', role: 'Student, Block A', text: 'Raising complaints and tracking fees is now super easy. The student portal is incredibly intuitive.', avatar: 'RM', color: '#06b6d4' },
  { name: 'Admin Kapoor', role: 'Hostel Administrator', text: 'Room allocation used to take days. Now it\'s done in minutes with full visibility of every block.', avatar: 'AK', color: '#8b5cf6' },
  { name: 'Prof. Ananya Singh', role: 'Dean of Students, NIT', text: 'The real-time monitoring and automated billing have cut our administrative overhead by 60%.', avatar: 'AS', color: '#ec4899' },
  { name: 'Vikram Das', role: 'IT Head, Hostel Board', text: 'Clean React frontend, robust .NET backend, and MySQL database. Technically very impressive stack.', avatar: 'VD', color: '#f59e0b' },
  { name: 'Meera Nair', role: 'Finance Admin', text: 'Fee collection tracking is flawless. The payment status reports export beautifully for our audits.', avatar: 'MN', color: '#22c55e' },
];

const WHY = [
  { icon: '⚡', title: 'Faster Management', desc: 'Reduce administrative tasks by 70% with automated workflows and smart dashboards.', pct: 70 },
  { icon: '📄', title: 'Paperless Operations', desc: 'Eliminate manual registers and physical files with a fully digital management system.', pct: 90 },
  { icon: '🤖', title: 'Smart Automation', desc: 'Auto-generate receipts, fee reminders and complaint reports without manual intervention.', pct: 80 },
  { icon: '📡', title: 'Real-time Monitoring', desc: 'Live occupancy data, complaint status and attendance — all updated instantly.', pct: 95 },
  { icon: '😊', title: 'Student Experience', desc: 'Self-service portal for students to track fees, complaints and mess attendance independently.', pct: 85 },
];

function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

function useCounter(target, visible, duration = 2000) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [visible, target, duration]);
  return count;
}

function StatCounter({ target, suffix = '' }) {
  const [ref, visible] = useInView(0.3);
  const count = useCounter(target, visible);
  return <div ref={ref} className="l-stat-num">{count}{suffix}</div>;
}

function FadeSection({ children, delay = 0 }) {
  const [ref, visible] = useInView();
  return (
    <div ref={ref} className="l-fade-up" style={{ transitionDelay: `${delay}ms`, opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(30px)' }}>
      {children}
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [typingIdx, setTypingIdx] = useState(0);
  const [typingText, setTypingText] = useState('');
  const [typingDel, setTypingDel] = useState(false);
  const [progressVisible, setProgressVisible] = useState(false);
  const whyRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const word = TYPING_WORDS[typingIdx];
    let timeout;
    if (!typingDel && typingText.length < word.length) {
      timeout = setTimeout(() => setTypingText(word.slice(0, typingText.length + 1)), 100);
    } else if (!typingDel && typingText.length === word.length) {
      timeout = setTimeout(() => setTypingDel(true), 1800);
    } else if (typingDel && typingText.length > 0) {
      timeout = setTimeout(() => setTypingText(typingText.slice(0, -1)), 60);
    } else if (typingDel && typingText.length === 0) {
      setTypingDel(false);
      setTypingIdx((typingIdx + 1) % TYPING_WORDS.length);
    }
    return () => clearTimeout(timeout);
  }, [typingText, typingDel, typingIdx]);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setProgressVisible(true); }, { threshold: 0.2 });
    if (whyRef.current) obs.observe(whyRef.current);
    return () => obs.disconnect();
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
  };

  return (
    <div className="landing-root">
      {/* NAVBAR */}
      <nav className={`l-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="l-nav-logo">SmartHostel</div>
        <ul className="l-nav-links">
          {['features', 'dashboard', 'analytics', 'testimonials', 'contact'].map(id => (
            <li key={id}><a href={`#${id}`} onClick={e => { e.preventDefault(); scrollTo(id); }}>{id.charAt(0).toUpperCase() + id.slice(1)}</a></li>
          ))}
        </ul>
        <div className="l-nav-cta">
          <button className="l-btn l-btn-ghost" onClick={() => navigate('/login')}>Login</button>
          <button className="l-btn l-btn-primary" onClick={() => navigate('/login')}>Get Started</button>
        </div>
        <button className="l-hamburger" onClick={() => setMobileOpen(o => !o)}>
          <span /><span /><span />
        </button>
      </nav>
      {mobileOpen && (
        <div className="l-nav-mobile">
          {['features','dashboard','analytics','testimonials','contact'].map(id => (
            <a key={id} href={`#${id}`} onClick={e => { e.preventDefault(); scrollTo(id); }}>{id.charAt(0).toUpperCase() + id.slice(1)}</a>
          ))}
          <button className="l-btn l-btn-primary" onClick={() => navigate('/login')} style={{ marginTop: '.5rem' }}>Get Started →</button>
        </div>
      )}

      {/* HERO */}
      <section className="l-hero" id="home">
        <div className="l-hero-bg">
          <div className="l-blob l-blob-1" />
          <div className="l-blob l-blob-2" />
          <div className="l-blob l-blob-3" />
        </div>
        <div style={{ width: '100%', maxWidth: 1100, margin: '0 auto' }}>
          <div className="l-hero-content">
            <div className="l-hero-badge">✨ Next-Generation Hostel Management</div>
            <h1 className="l-hero-title">
              Transform Hostel Management<br />
              into a{' '}
              <span className="l-gradient-text">{typingText}<span className="l-typing-cursor" /></span>
              <br />Digital Experience
            </h1>
            <p className="l-hero-sub">
              A complete cloud-ready hostel ERP built with React + ASP.NET Core. Manage students, rooms, complaints, fees and mess attendance — all from one beautiful dashboard.
            </p>
            <div className="l-hero-btns">
              <button className="l-btn l-btn-primary l-btn-lg" onClick={() => navigate('/login')}>🚀 Get Started Free</button>
              <button className="l-btn l-btn-outline l-btn-lg" onClick={() => scrollTo('dashboard')}>📊 Live Demo</button>
              <button className="l-btn l-btn-ghost l-btn-lg" onClick={() => scrollTo('features')}>Explore Features →</button>
            </div>
          </div>

          {/* MOCKUP WINDOW */}
          <div className="l-mockup">
            <div className="l-mockup-window">
              <div className="l-mockup-bar">
                <div className="l-dot l-dot-r" /><div className="l-dot l-dot-y" /><div className="l-dot l-dot-g" />
                <div className="l-mockup-url">localhost:3000/dashboard</div>
              </div>
              <div className="l-mockup-body">
                <div className="l-mock-sidebar">
                  {['🏠 Overview','🎓 Students','🏠 Rooms','📋 Complaints','💳 Fees','🍽️ Mess','📊 Reports'].map((item, i) => (
                    <div key={i} className={`l-mock-nav-item ${i === 0 ? 'active' : ''}`}>{item}</div>
                  ))}
                </div>
                <div className="l-mock-main">
                  <div className="l-mock-stats">
                    {[
                      { val: '248', lbl: 'Total Students', color: '#6366f1' },
                      { val: '186', lbl: 'Rooms Occupied', color: '#06b6d4' },
                      { val: '12', lbl: 'Open Complaints', color: '#ef4444' },
                      { val: '₹4.2L', lbl: 'Fees Collected', color: '#22c55e' },
                    ].map(s => (
                      <div key={s.lbl} className="l-mock-stat">
                        <div className="l-mock-stat-val" style={{ color: s.color }}>{s.val}</div>
                        <div className="l-mock-stat-lbl">{s.lbl}</div>
                      </div>
                    ))}
                  </div>
                  <div className="l-mock-charts">
                    <div className="l-mock-chart-box">
                      <div className="l-mock-chart-title">Block Occupancy</div>
                      <div className="l-bar-chart">
                        {[85,72,90,60,45].map((h, i) => (
                          <div key={i} className="l-bar" style={{ height: `${h}%`, background: `hsl(${230 + i * 20},70%,60%)`, animationDelay: `${i * 0.1}s` }} />
                        ))}
                      </div>
                    </div>
                    <div className="l-mock-chart-box">
                      <div className="l-mock-chart-title">Fee Status</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                        {[['Paid', '64%', '#22c55e'],['Partial', '20%', '#f59e0b'],['Pending', '16%', '#ef4444']].map(([lbl, pct, clr]) => (
                          <div key={lbl}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.65rem', marginBottom: 3 }}>
                              <span style={{ color: '#94a3b8' }}>{lbl}</span><span style={{ color: clr }}>{pct}</span>
                            </div>
                            <div style={{ height: 4, background: 'rgba(255,255,255,.06)', borderRadius: 100 }}>
                              <div style={{ width: pct, height: '100%', background: clr, borderRadius: 100 }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="l-scroll-indicator">
          <span>Scroll</span>
          <div className="l-scroll-arrow" />
        </div>
      </section>

      {/* STATS */}
      <div className="l-stats-section">
        <div className="l-stats-grid">
          {[
            { target: 1000, suffix: '+', label: 'Students Managed' },
            { target: 500, suffix: '+', label: 'Rooms Allocated' },
            { target: 99, suffix: '%', label: 'System Efficiency' },
            { target: 24, suffix: '/7', label: 'Live Monitoring' },
          ].map(s => (
            <div key={s.label}>
              <StatCounter target={s.target} suffix={s.suffix} />
              <div className="l-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* FEATURES */}
      <section id="features" style={{ padding: '6rem 2rem', maxWidth: 1200, margin: '0 auto' }}>
        <FadeSection>
          <div className="l-section-label">Features</div>
          <h2 className="l-section-title">Everything You Need to<br /><span className="l-gradient-text">Run a Smart Hostel</span></h2>
          <p className="l-section-sub">From student onboarding to complaint resolution — every hostel operation covered in one unified platform.</p>
        </FadeSection>
        <div className="l-features-grid" style={{ marginTop: '3rem' }}>
          {FEATURES.map((f, i) => (
            <FadeSection key={f.title} delay={i * 60}>
              <div className="l-feature-card">
                <div className="l-feature-icon" style={{ background: f.color }}>{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            </FadeSection>
          ))}
        </div>
      </section>

      {/* DASHBOARD SHOWCASE */}
      <section id="dashboard" style={{ padding: '6rem 2rem', background: 'rgba(255,255,255,0.01)', borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <FadeSection>
            <div className="l-section-label">Dashboard Showcase</div>
            <h2 className="l-section-title">Powerful Analytics<br /><span className="l-gradient-text">At Your Fingertips</span></h2>
          </FadeSection>
          <div className="l-showcase-wrap">
            <FadeSection>
              <div className="l-showcase-points">
                {[
                  { icon: '📊', title: 'Live KPI Dashboard', desc: 'Real-time student count, room occupancy, pending complaints and fee collection stats.' },
                  { icon: '📈', title: 'Block-wise Charts', desc: 'Visual occupancy analytics per block with interactive bar and donut charts.' },
                  { icon: '💰', title: 'Revenue Tracking', desc: 'Monthly fee collection trends, outstanding dues and payment method breakdown.' },
                  { icon: '⚡', title: 'Activity Feed', desc: 'Live timeline of recent registrations, complaint resolutions and payments.' },
                ].map(p => (
                  <div key={p.title} className="l-showcase-point">
                    <div className="l-showcase-icon">{p.icon}</div>
                    <div><strong style={{ fontSize: '.9rem' }}>{p.title}</strong><p style={{ fontSize: '.82rem', color: '#94a3b8', margin: '.3rem 0 0', lineHeight: 1.6 }}>{p.desc}</p></div>
                  </div>
                ))}
              </div>
            </FadeSection>
            <FadeSection delay={150}>
              <div className="l-showcase-chart" id="analytics">
                <p style={{ fontSize: '.75rem', color: '#94a3b8', marginBottom: '1rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em' }}>Block Occupancy Overview</p>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={barData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <XAxis dataKey="block" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: '#f8fafc' }} />
                    <Bar dataKey="occupied" fill="#6366f1" radius={[6, 6, 0, 0]} name="Occupied" />
                    <Bar dataKey="total" fill="rgba(99,102,241,0.15)" radius={[6, 6, 0, 0]} name="Total" />
                  </BarChart>
                </ResponsiveContainer>
                <p style={{ fontSize: '.75rem', color: '#94a3b8', margin: '1.25rem 0 .5rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em' }}>Complaint Status</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <PieChart width={100} height={100}>
                    <Pie data={pieData} cx={45} cy={45} innerRadius={28} outerRadius={45} dataKey="value" strokeWidth={0}>
                      {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                    </Pie>
                  </PieChart>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '.4rem' }}>
                    {pieData.map((d, i) => (
                      <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '.5rem', fontSize: '.78rem' }}>
                        <div style={{ width: 10, height: 10, borderRadius: 2, background: PIE_COLORS[i] }} />
                        <span style={{ color: '#94a3b8' }}>{d.name}</span>
                        <span style={{ fontWeight: 700, marginLeft: 'auto' }}>{d.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </FadeSection>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section style={{ padding: '6rem 2rem', maxWidth: 1200, margin: '0 auto' }} ref={whyRef}>
        <FadeSection>
          <div className="l-section-label">Why Choose Us</div>
          <h2 className="l-section-title">Built for the<br /><span className="l-gradient-text">Modern Hostel</span></h2>
        </FadeSection>
        <div className="l-why-grid">
          {WHY.map((w, i) => (
            <FadeSection key={w.title} delay={i * 80}>
              <div className="l-why-card">
                <div style={{ fontSize: '1.75rem' }}>{w.icon}</div>
                <h4>{w.title}</h4>
                <p>{w.desc}</p>
                <div className="l-progress-bar">
                  <div className="l-progress-fill" style={{ width: progressVisible ? `${w.pct}%` : '0%', transitionDelay: `${i * 0.15}s` }} />
                </div>
                <div style={{ fontSize: '.72rem', color: '#94a3b8', marginTop: '.4rem', textAlign: 'right' }}>{w.pct}% improvement</div>
              </div>
            </FadeSection>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" style={{ padding: '6rem 0', background: 'rgba(255,255,255,0.01)', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 2rem' }}>
          <FadeSection>
            <div className="l-section-label">Testimonials</div>
            <h2 className="l-section-title">Loved by <span className="l-gradient-text">Hostel Teams</span></h2>
          </FadeSection>
        </div>
        <div className="l-testimonials-wrap" style={{ marginTop: '3rem', overflow: 'hidden' }}>
          <div className="l-testimonials-track">
            {[...TESTIMONIALS, ...TESTIMONIALS].map((t, i) => (
              <div key={i} className="l-testimonial-card">
                <div className="l-stars">★★★★★</div>
                <p className="l-testimonial-text">"{t.text}"</p>
                <div className="l-testimonial-author">
                  <div className="l-avatar" style={{ background: t.color }}>{t.avatar}</div>
                  <div><div className="l-author-name">{t.name}</div><div className="l-author-role">{t.role}</div></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="contact" className="l-cta-section">
        <div className="l-cta-bg" />
        <div className="l-blob" style={{ width: 400, height: 400, background: 'radial-gradient(circle,rgba(99,102,241,.2),transparent 70%)', top: '-100px', left: '-100px', position: 'absolute', borderRadius: '50%', filter: 'blur(60px)', animation: 'blobFloat 8s ease-in-out infinite' }} />
        <div className="l-cta-content">
          <FadeSection>
            <div className="l-section-label">Get Started Today</div>
            <h2 className="l-cta-title">Ready to Transform Your <span className="l-gradient-text">Hostel Management?</span></h2>
            <p className="l-cta-sub">Join hundreds of hostels already running smarter operations. Login and explore the full dashboard in minutes.</p>
            <div className="l-cta-btns">
              <button className="l-btn l-btn-primary l-btn-lg" onClick={() => navigate('/login')}>🚀 Start Now — It's Free</button>
              <button className="l-btn l-btn-outline l-btn-lg" onClick={() => scrollTo('features')}>Explore Features</button>
            </div>
          </FadeSection>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="l-footer">
        <div className="l-footer-grid">
          <div className="l-footer-brand">
            <div className="l-nav-logo" style={{ fontSize: '1.4rem' }}>SmartHostel</div>
            <p>A modern hostel management ERP built with React 18, ASP.NET Core 8, and MySQL. Designed for institutions that demand excellence.</p>
            <div className="l-social-links" style={{ marginTop: '1.25rem' }}>
              {['🐙', '💼', '🐦', '📧'].map((icon, i) => (
                <a key={i} href="#" className="l-social-btn" onClick={e => e.preventDefault()}>{icon}</a>
              ))}
            </div>
          </div>
          <div className="l-footer-col">
            <h5>Product</h5>
            <ul>
              {['Features', 'Dashboard', 'Analytics', 'Pricing', 'Changelog'].map(l => (
                <li key={l}><a href="#" onClick={e => e.preventDefault()}>{l}</a></li>
              ))}
            </ul>
          </div>
          <div className="l-footer-col">
            <h5>System</h5>
            <ul>
              {['Student Portal', 'Admin Panel', 'Room Management', 'Fee Tracking', 'Reports'].map(l => (
                <li key={l}><a href="#" onClick={e => e.preventDefault()}>{l}</a></li>
              ))}
            </ul>
          </div>
          <div className="l-footer-col">
            <h5>Info</h5>
            <ul>
              {['About', 'Documentation', 'API Reference', 'Support', 'Contact'].map(l => (
                <li key={l}><a href="#" onClick={e => e.preventDefault()}>{l}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="l-footer-bottom">
          <p>© 2026 Smart Hostel Management System. Built with ❤️ using React + .NET</p>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            {['Privacy', 'Terms', 'Cookies'].map(l => (
              <a key={l} href="#" onClick={e => e.preventDefault()} style={{ color: '#94a3b8', fontSize: '.8rem', textDecoration: 'none' }}>{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
