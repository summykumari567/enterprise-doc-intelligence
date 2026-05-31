import React, { useState } from 'react';
import './styles/globals.css';
import Card from './components/Card';
import UploadZone from './components/UploadZone';
import ChatBox from './components/ChatBox';
import AuditLog from './components/AuditLog';

export default function App() {
  const [view, setView] = useState('home');

  if (view === 'platform') {
    return (
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
          <div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--accent-cyan)', letterSpacing: '0.1em' }}>#012</span>
            <h1 style={{ fontSize: '1.5rem', marginTop: '4px' }}>Enterprise Document Intelligence</h1>
          </div>
          <button
            onClick={() => setView('home')}
            style={{ background: 'transparent', border: '1px solid var(--bg-card-border)', color: 'var(--text-muted)', padding: '8px 16px', borderRadius: '4px' }}
          >
            ← Back
          </button>
        </div>
        <UploadZone />
        <ChatBox />
        <AuditLog />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', gap: '24px' }}>
      <div style={{ textAlign: 'center', marginBottom: '8px' }}>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          Project Catalog
        </p>
        <h1 style={{ fontSize: '1.8rem', marginTop: '8px' }}>Document Intelligence Suite</h1>
      </div>
      <Card
        id="#012"
        stars={5}
        title="Enterprise Document Intelligence Platform"
        description="Upload PDFs, Word docs, Notion pages. Get a GPT-powered Q&A over your entire organization's knowledge base with access controls and audit logs."
        tags={['Pinecone', 'OpenAI', 'Next.js', 'PostgreSQL']}
        demand={97}
        onClick={() => setView('platform')}
      />
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
        Click card to open platform →
      </p>
    </div>
  );
}