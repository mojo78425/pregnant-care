import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  Check,
  HeartPulse,
  MessageCircle,
  Stethoscope,
} from 'lucide-react'
import Feature from '../components/Feature'
import Footer from '../components/Footer'

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-content animate-fade-up">
            <span className="hero-kicker"><HeartPulse size={15} /> Pregnancy care, made personal</span>
            <h1>Care for every step of your <span>motherhood journey.</span></h1>
            <p className="hero-copy">
              MamaCare keeps appointments, care plans, questions and conversations
              together—so you can feel informed and supported from the first visit onward.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/login">
                Start your care journey <ArrowRight size={17} />
              </Link>
              <Link className="btn btn-secondary" to="/how-it-works">
                See how it works
              </Link>
            </div>
            <div className="hero-trust">
              <span><Check size={14} /> Secure private portal</span>
              <span><Check size={14} /> Built for mothers & care teams</span>
            </div>
          </div>
          <div className="hero-art animate-rise-in">
            <img
              className="hero-photo"
              src="https://images.unsplash.com/photo-1542385151-efd9000785a0?auto=format&fit=crop&w=1100&q=88"
              alt="A pregnant woman smiling during a calm moment"
            />
            <div className="float-card float-one">
              <span className="float-icon"><CalendarDays size={18} /></span>
              <div>
                <small>Next appointment</small>
                <strong>Keep it in view</strong>
              </div>
            </div>
            <div className="float-card float-two">
              <span className="float-icon float-icon-green"><HeartPulse size={18} /></span>
              <div className="vital-copy">
                <small>Health snapshot</small>
                <div className="vital-metrics">
                  <strong><span>72</span> bpm</strong>
                  <strong><span>110/70</span>BP</strong>
                  <strong><span>36.6°</span>Temp</strong>
                </div>
                <div className="heart-line" aria-label="Animated heart beat line">
                  <svg viewBox="0 0 100 24" role="img" aria-label="Heart beat trend">
                    <path d="M0 14h18l5-8 7 16 6-10 5 2h10l5-7 7 18 7-13 6 2h24" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip" aria-label="MamaCare benefits">
        <div className="container trust-grid">
          <div><strong>Personal</strong><span>care space</span></div>
          <div><strong>Connected</strong><span>to your team</span></div>
          <div><strong>Clear</strong><span>pregnancy guidance</span></div>
          <div><strong>Private</strong><span>and protected</span></div>
        </div>
      </section>

      <section className="section services-preview" id="services">
        <div className="container">
          <div className="section-heading-row">
            <div>
              <span className="eyebrow">Everything in one place</span>
              <h2>Support that follows your pregnancy</h2>
            </div>
            <Link className="text-link" to="/services">Explore all services <ArrowRight size={16} /></Link>
          </div>
          <div className="cards service-cards">
            <Feature icon="01" title="Pregnancy timeline" text="Keep your key milestones, due date and visit details together as your journey progresses." />
            <Feature icon="02" title="Appointments" text="Request visits and keep schedules, dates and care information easy to find." />
            <Feature icon="03" title="Care team messaging" text="Communicate with your connected healthcare provider in one private place." />
          </div>
        </div>
      </section>

      <section className="section journey-section" id="how">
        <div className="container">
          <div className="journey-grid">
            <div className="journey-photo">
              <img
                src="https://images.unsplash.com/photo-1542385151-efd9000785a0?auto=format&fit=crop&w=900&q=85"
                alt="Mother relaxing during pregnancy"
              />
              <div className="journey-badge"><Stethoscope size={20} /><span><strong>Whole-person care</strong><small>Mother and care team</small></span></div>
            </div>
            <div className="journey-copy">
              <span className="eyebrow">A calmer care experience</span>
              <h2>Stay present for the moments that matter</h2>
              <p>MamaCare turns scattered pregnancy information into a clear, supportive routine.</p>
              <div className="journey-list">
                <div><span><Check size={16} /></span><div><strong>Organize your care</strong><p>Find appointments and care plans without searching through multiple sources.</p></div></div>
                <div><span><Check size={16} /></span><div><strong>Ask with confidence</strong><p>Keep questions and provider responses together before and after visits.</p></div></div>
                <div><span><Check size={16} /></span><div><strong>Feel supported</strong><p>Move through pregnancy with helpful information and a connected care team.</p></div></div>
              </div>
              <Link className="btn btn-dark" to="/about">Discover MamaCare <ArrowRight size={16} /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <div className="cta">
            <div>
              <span className="cta-kicker">Ready when you are</span>
              <h2>Your care journey starts here.</h2>
              <p>Create an account or sign in to connect with your maternal care team.</p>
            </div>
            <Link className="btn btn-light" to="/login">Open your portal <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}
