import { Link } from 'react-router-dom'
import Brand from './Brand'

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand"><Brand /></div>
            <p className="max-w-[340px]">
              Supportive pregnancy care, helpful information, and better connections between mothers and healthcare professionals.
            </p>
          </div>
          <div>
            <strong>Explore</strong>
            <p>
              <Link to="/about">About MamaCare</Link><br />
              <Link to="/services">Our services</Link><br />
              <Link to="/how-it-works">How it works</Link><br />
              <Link to="/login">Mother &amp; provider portal</Link><br />
              <Link to="/admin-portal">Administrator portal</Link>
            </p>
          </div>
          <div>
            <strong>Care and support</strong>
            <p>
              For account access, contact your organization’s MamaCare administrator.
              For urgent concerns, contact local emergency or maternity services.
            </p>
          </div>
        </div>
        <div className="mt-8 border-t border-[#45554e] pt-5 text-[11px] text-[#aebbb4]">
          © 2026 MamaCare. Not an emergency service or a substitute for professional medical care.
        </div>
      </div>
    </footer>
  )
}
