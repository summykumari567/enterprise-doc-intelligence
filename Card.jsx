import React from 'react';

const Stars = ({ count = 5 }) => (
  <span style={{ color: 'var(--star-color)', letterSpacing: '2px', fontSize: '0.85rem' }}>
    {'★'.repeat(count)}
  </span>
);

const DemandBar = ({ value }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '20px' }}>
    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.12em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
      Demand
    </span>
    <div className="demand-bar" style={{ flex: 1 }}>
      <div className="demand-bar-fill" style={{ width: `${value}%` }} />
    </div>
    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--accent-cyan)', minWidth: '36px', textAlign: 'right' }}>
      {value}%
    </span>
  </div>
);

export default function Card({ id = '#012', stars = 5, title, description, tags = [], demand = 97, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--bg-card-border)',
        borderRadius: '6px',
        padding: '24px',
        maxWidth: '480px',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'border-color var(--transition)',
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-cyan)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--bg-card-border)'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--accent-cyan)', letterSpacing: '0.1em' }}>{id}</span>
        <Stars count={stars} />
      </div>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.3, marginBottom: '12px' }}>
        {title}
      </h2>
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '20px' }}>
        {description}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
      </div>
      <DemandBar value={demand} />
    </div>
  );
}