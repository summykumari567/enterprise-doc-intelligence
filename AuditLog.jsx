import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export default function AuditLog() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    axios.get(`${API_BASE}/audit-logs`).then(res => setLogs(res.data)).catch(() => {
      setLogs([
        { id: 1, action: 'UPLOAD', file: 'Q3_Report.pdf', user: 'admin', time: '2025-03-01 10:22' },
        { id: 2, action: 'QUERY', query: 'What is total revenue?', user: 'admin', time: '2025-03-01 10:25' },
        { id: 3, action: 'UPLOAD', file: 'Policy_v2.docx', user: 'editor', time: '2025-03-01 11:00' },
      ]);
    });
  }, []);

  const actionColor = a => a === 'UPLOAD' ? 'var(--accent-cyan)' : 'var(--accent-purple)';

  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--bg-card-border)', borderRadius: '6px', marginTop: '24px' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--bg-card-border)', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
        Audit Log
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--bg-card-border)' }}>
            {['Action', 'Details', 'User', 'Time'].map(h => (
              <th key={h} style={{ padding: '10px 16px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 400, letterSpacing: '0.08em' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {logs.map(log => (
            <tr key={log.id} style={{ borderBottom: '1px solid var(--bg-card-border)' }}>
              <td style={{ padding: '10px 16px', color: actionColor(log.action) }}>{log.action}</td>
              <td style={{ padding: '10px 16px', color: 'var(--text-secondary)' }}>{log.file || log.query || '—'}</td>
              <td style={{ padding: '10px 16px', color: 'var(--text-muted)' }}>{log.user}</td>
              <td style={{ padding: '10px 16px', color: 'var(--text-muted)' }}>{log.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}