import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export default function ChatBox() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Ask me anything about your uploaded documents.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { role: 'user', text: input }]);
    setInput('');
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/query`, { question: input });
      setMessages(prev => [...prev, { role: 'assistant', text: res.data.answer }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: '❌ Error connecting to backend.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--bg-card-border)', borderRadius: '6px', display: 'flex', flexDirection: 'column', height: '420px' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--bg-card-border)', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
        Q&A — Powered by OpenAI + Pinecone
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            background: msg.role === 'user' ? 'rgba(0,212,255,0.1)' : 'var(--bg-primary)',
            border: `1px solid ${msg.role === 'user' ? 'var(--accent-cyan)' : 'var(--bg-card-border)'}`,
            borderRadius: '4px',
            padding: '10px 14px',
            maxWidth: '80%',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.78rem',
            color: 'var(--text-primary)',
            lineHeight: 1.6,
          }}>
            {msg.text}
          </div>
        ))}
        {loading && <div style={{ alignSelf: 'flex-start', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Thinking...</div>}
        <div ref={bottomRef} />
      </div>
      <div style={{ display: 'flex', borderTop: '1px solid var(--bg-card-border)', padding: '12px 16px', gap: '10px' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
          placeholder="Ask a question about your documents..."
          style={{ flex: 1, background: 'var(--bg-primary)', border: '1px solid var(--bg-card-border)', borderRadius: '4px', padding: '8px 12px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '0.78rem', outline: 'none' }}
        />
        <button
          onClick={sendMessage}
          disabled={loading}
          style={{ background: 'transparent', border: '1px solid var(--accent-cyan)', color: 'var(--accent-cyan)', padding: '8px 16px', borderRadius: '4px', transition: 'all 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-cyan)'; e.currentTarget.style.color = '#000'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--accent-cyan)'; }}
        >
          Send
        </button>
      </div>
    </div>
  );
}