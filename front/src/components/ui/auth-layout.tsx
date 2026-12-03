import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Navigation } from 'lucide-react';
import tripPhoto from '@/assets/trip-example.jpg';

export function AuthLayout({ title, description, children, storySide = 'left' }: {
  title: string; description: string; children: ReactNode; storySide?: 'left' | 'right';
}) {
  return <div className="auth-layout">
    <a href="#main-content" className="skip-link">Pular para o conteúdo</a>
    <section className={`auth-story ${storySide === 'right' ? 'lg:order-2' : ''}`} aria-label="Viajero">
      <Link to="/login" className="auth-brand"><Navigation aria-hidden="true" />Viajero</Link>
      <div className="auth-visual" aria-hidden="true">
        <img src={tripPhoto} alt="" className="auth-photo" />
        <div className="auth-route"><span /><MapPin /></div>
      </div>
      <div className="auth-story-copy space-y-4"><h2>{title}</h2><p>{description}</p></div>
    </section>
    <main id="main-content" tabIndex={-1} className={`auth-form-panel ${storySide === 'right' ? 'lg:order-1' : ''}`}>{children}</main>
  </div>;
}
