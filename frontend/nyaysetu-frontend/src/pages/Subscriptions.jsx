import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Building2, Gavel, ShieldCheck, Scale } from 'lucide-react';
import Header from '../components/landing/Header';
import Footer from '../components/landing/Footer';

const plans = [
    {
        role: 'Litigant',
        icon: Briefcase,
        price: '₹0',
        audience: 'Open access to justice',
        features: [
            'Create and track cases',
            'Access case diary and hearing details',
            'Use essential self-service tools',
        ],
        accent: '#3b82f6',
    },
    {
        role: 'Lawyer',
        icon: Scale,
        price: '₹499',
        audience: 'For independent legal professionals',
        features: [
            'Manage cases and client matters',
            'Prepare documents and organize evidence',
            'Use legal research and practice tools',
        ],
        accent: '#8b5cf6',
        featured: true,
    },
    {
        role: 'Judge',
        icon: Gavel,
        price: '₹0',
        audience: 'Institutional access',
        features: [
            'Review assigned cases and dockets',
            'Manage hearings and court schedules',
            'Access judicial workflow tools',
        ],
        accent: '#ec4899',
    },
    {
        role: 'Police',
        icon: ShieldCheck,
        price: '₹0',
        audience: 'Government / institutional access',
        features: [
            'Submit and manage FIR records',
            'Track investigation workflows',
            'Coordinate case handover securely',
        ],
        accent: '#10b981',
    },
];

export default function Subscriptions() {
    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-main)', color: 'var(--text-main)' }}>
            <Header />
            <main style={{ padding: '120px 1.5rem 5rem' }}>
                <section style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <div style={{ maxWidth: '720px', margin: '0 auto 3.5rem', textAlign: 'center' }}>
                        <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.55rem 0.9rem',
                            border: '1px solid var(--border-light)',
                            borderRadius: '999px',
                            color: 'var(--color-primary)',
                            fontSize: '0.85rem',
                            fontWeight: 700,
                        }}>
                            <Building2 size={16} />
                            Plans for every role
                        </span>
                        <h1 style={{ margin: '1.25rem 0 0.75rem', fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', lineHeight: 1.1 }}>
                            Simple monthly plans
                        </h1>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.7 }}>
                            Affordable access for citizens, with professional tools for lawyers and institutional access for court and police teams.
                        </p>
                    </div>

                    <div className="subscription-plans-grid">
                        {plans.map(({ role, icon: Icon, price, audience, features, accent, featured }) => (
                            <article key={role} style={{
                                position: 'relative',
                                display: 'flex',
                                flexDirection: 'column',
                                padding: '1.75rem',
                                background: 'var(--bg-surface)',
                                border: `1px solid ${featured ? accent : 'var(--border-light)'}`,
                                borderRadius: '1.25rem',
                                boxShadow: featured ? 'var(--shadow-hover)' : 'var(--shadow-sm)',
                            }}>
                                {featured && (
                                    <span style={{
                                        position: 'absolute',
                                        top: '-0.75rem',
                                        right: '1.25rem',
                                        padding: '0.35rem 0.7rem',
                                        borderRadius: '999px',
                                        color: '#fff',
                                        background: accent,
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                    }}>
                                        Professional plan
                                    </span>
                                )}
                                <div style={{
                                    width: '3rem',
                                    height: '3rem',
                                    display: 'grid',
                                    placeItems: 'center',
                                    borderRadius: '0.9rem',
                                    color: accent,
                                    background: `${accent}1a`,
                                }}>
                                    <Icon size={22} />
                                </div>
                                <h2 style={{ margin: '1.25rem 0 0.35rem', fontSize: '1.4rem' }}>{role}</h2>
                                <p style={{ margin: 0, minHeight: '2.8rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{audience}</p>
                                <p style={{ margin: '1.35rem 0 1.5rem' }}>
                                    <strong style={{ fontSize: '2.35rem', letterSpacing: '-0.04em' }}>{price}</strong>
                                    <span style={{ color: 'var(--text-secondary)' }}> / month</span>
                                </p>
                                <div style={{ height: '1px', background: 'var(--border-light)', marginBottom: '1.25rem' }} />
                                <ul style={{ display: 'grid', gap: '0.9rem', listStyle: 'none', padding: 0, margin: '0 0 1.75rem', flex: 1 }}>
                                    {features.map((feature) => (
                                        <li key={feature} style={{ display: 'flex', gap: '0.65rem', alignItems: 'flex-start', color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5 }}>
                                            <ShieldCheck size={17} style={{ color: accent, flexShrink: 0, marginTop: '0.1rem' }} />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                                <Link to="/signup" style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem',
                                    padding: '0.85rem 1rem',
                                    borderRadius: '0.75rem',
                                    color: featured ? '#fff' : 'var(--text-main)',
                                    background: featured ? accent : 'var(--bg-hover)',
                                    fontWeight: 700,
                                    textDecoration: 'none',
                                }}>
                                    Get started <ArrowRight size={17} />
                                </Link>
                            </article>
                        ))}
                    </div>

                    <p style={{ margin: '1.75rem auto 0', maxWidth: '800px', color: 'var(--text-muted)', textAlign: 'center', fontSize: '0.85rem', lineHeight: 1.6 }}>
                        These are proposed demo prices for display only. Payments and subscriptions are not enabled; institutional pricing would be arranged through the relevant organization.
                    </p>
                </section>
            </main>
            <Footer />
            <style>{`
                .subscription-plans-grid {
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 1.25rem;
                    align-items: stretch;
                }
                @media (max-width: 1000px) {
                    .subscription-plans-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
                }
                @media (max-width: 560px) {
                    .subscription-plans-grid { grid-template-columns: 1fr; }
                }
            `}</style>
        </div>
    );
}
