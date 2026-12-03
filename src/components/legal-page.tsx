import { Link } from '@tanstack/react-router';
import { Wind } from 'lucide-react';
import type { ReactNode } from 'react';
import { CONTACT_EMAIL } from '@/lib/vip-help';

export const SELLER = 'Help4us';
export function ContactLink() { return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>; }
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return <div className="legal-shell"><header className="legal-header"><Link to="/" className="brand"><Wind className="brand-mark" /><div><div className="brand-title">SHINOBI</div><div className="brand-subtitle">Idle Chronicles</div></div></Link><LegalLinks /></header>
    <main className="legal-content"><h1>{title}</h1><p className="legal-updated">Dernière mise à jour : {updated}</p>{children}</main>
    <footer className="legal-footer"><LegalLinks /><span>© {new Date().getFullYear()} {SELLER}</span></footer></div>;
}
export function LegalLinks() {
  return <nav className="legal-links" aria-label="Informations légales"><Link to="/pricing">Tarifs</Link><Link to="/terms">Conditions</Link><Link to="/privacy">Confidentialité</Link><Link to="/refund">Remboursement</Link></nav>;
}
