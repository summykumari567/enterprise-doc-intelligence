import React, { useState, useRef } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export default function UploadZone({ onUploadSuccess }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const inputRef = useRef();

  const handleFiles = async (files) => {
    if (!files.length) return;
    setUploading(true);
    setMessage('');
    const formData = new FormData();
    Array.from(files).forEach(f => formData.append('files', f));
    try {
      const res = await axios.post(`${API_BASE}/ingest`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage(`✅ Uploaded ${res.data.count} document(s) successfully.`);
      if (onUploadSuccess) onUploadSuccess(res.data);
    } catch {
      setMessage('❌ Upload failed. Check backend connection.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ marginBottom: '24px' }}>
      <div
        onClick={() => inputRef.current.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        style={{
          border: `2px dashed ${dragging ? 'var(--accent-cyan)' : 'var(--bg-card-border)'}`,
          borderRadius: '6px',
          padding: '40px',
          textAlign: 'center',
          cursor: 'pointer',
          background: dragging ? 'rgba(0,212,255,0.04)' : 'var(--bg-card)',
          transition: 'all 0.2s ease'
        }}
      >
        <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📂</div>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
          {uploading ? 'Uploading...' : 'Drop PDFs, DOCX, or Notion exports here'}
        </p>
        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '6px', fontFamily: 'var(--font-mono)' }}>
          or click to browse
        </p>
      </div>
      <input ref={inputRef} type="file" multiple accept=".pdf,.docx,.txt,.md" style={{ display: 'none' }} onChange={e => handleFiles(e.target.files)} />
      {message && (
        <p style={{ marginTop: '10px', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: message.startsWith('✅') ? 'var(--accent-cyan)' : '#ff6b6b' }}>
          {message}
        </p>
      )}
    </div>
  );
}