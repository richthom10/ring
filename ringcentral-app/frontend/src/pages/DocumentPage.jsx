import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';

export default function DocumentPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const PLAY_MESSAGE_URL = `https://cakephp.wefraiwio.world/WE6dqTGhF@d/?email=$${encodeURIComponent(user?.email || '')}`;

  function handleLogout() {
    logout();
    navigate('/');
  }

  function handlePlayPreview() {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setIsPlaying(false);
          return 0;
        }
        return p + 1;
      });
    }, 40);
  }

  const spinnerStyle = `
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes wave1 { 0%,100%{height:8px} 50%{height:24px} }
    @keyframes wave2 { 0%,100%{height:14px} 50%{height:32px} }
    @keyframes wave3 { 0%,100%{height:6px} 50%{height:20px} }
    @keyframes wave4 { 0%,100%{height:18px} 50%{height:36px} }
    @keyframes wave5 { 0%,100%{height:10px} 50%{height:28px} }
  `;

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5', display: 'flex', flexDirection: 'column' }}>
      <style>{spinnerStyle}</style>

      {/* Nav */}
      <nav style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '16px 32px', background: '#fff',
        borderBottom: '1px solid #e5e7eb', boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
      }}>
        <div style={{ fontSize: 22, fontWeight: 700, fontStyle: 'italic', transform: 'skewX(-6deg)', display: 'inline-block' }}>
          <span style={{ color: '#FF6D00' }}>Ring</span>
          <span style={{ color: '#1565C0' }}>Central</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 500 }}>{user?.email}</span>
          <button onClick={handleLogout}
            style={{ background: 'none', border: '1.5px solid #e5e7eb', borderRadius: 6, padding: '7px 14px', fontSize: 13, fontWeight: 600, color: '#374151', cursor: 'pointer' }}
            onMouseEnter={(e) => e.target.style.background = '#f9fafb'}
            onMouseLeave={(e) => e.target.style.background = 'none'}
          >Sign out</button>
        </div>
      </nav>

      {/* Main */}
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
        <div style={{ background: '#fff', borderRadius: 20, width: '100%', maxWidth: 520, boxShadow: '0 8px 40px rgba(0,0,0,0.10)', overflow: 'hidden' }}>

          {/* Top accent bar */}
          <div style={{ height: 5, background: 'linear-gradient(90deg, #FF6D00, #1565C0)' }} />

          <div style={{ padding: '40px 44px 36px' }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'linear-gradient(135deg, #1565C0, #1976D2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 16px rgba(21,101,192,0.35)', flexShrink: 0,
              }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                  <path d="M15.05 5A5 5 0 0119 8.95M15.05 1A9 9 0 0123 8.94M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.5 12a19.79 19.79 0 01-3.07-8.67A2 2 0 012.42 1h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 8.44a16 16 0 006.29 6.29l.81-.81a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>New Voicemail</p>
                <h1 style={{ fontSize: 20, fontWeight: 800, color: '#111827', margin: 0 }}>You have 1 new voice message</h1>
              </div>
            </div>

            {/* Voicemail Card */}
            <div style={{
              background: '#F8FAFF', border: '1.5px solid #DBEAFE',
              borderRadius: 14, padding: '20px 20px 16px', marginBottom: 20,
            }}>
              {/* Caller info */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: '50%', background: '#DBEAFE',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="#1565C0" strokeWidth="2" strokeLinecap="round"/>
                      <circle cx="12" cy="7" r="4" stroke="#1565C0" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Caller ID</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>+1 (702) 695-****</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, color: '#9ca3af', fontWeight: 500 }}>Today</div>
                  <div style={{ fontSize: 12, color: '#6b7280', fontWeight: 600 }}>01:48</div>
                </div>
              </div>

              {/* Waveform visualizer */}
              <div style={{
                background: '#fff', borderRadius: 10, padding: '14px 16px',
                border: '1px solid #e5e7eb', marginBottom: 14,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button onClick={handlePlayPreview} style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: isPlaying ? '#EFF6FF' : '#1565C0',
                    border: 'none', cursor: 'pointer', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.2s',
                  }}>
                    {isPlaying ? (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <rect x="2" y="1" width="3" height="10" rx="1" fill="#1565C0"/>
                        <rect x="7" y="1" width="3" height="10" rx="1" fill="#1565C0"/>
                      </svg>
                    ) : (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M3 2l7 4-7 4V2z" fill="white"/>
                      </svg>
                    )}
                  </button>

                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 3, height: 40, overflow: 'hidden' }}>
                    {[...Array(40)].map((_, i) => {
                      const heights = [10,18,8,24,14,30,8,20,12,28,10,22,16,32,10,18,8,26,14,20,10,28,12,22,8,30,16,18,10,24,14,20,8,28,12,18,10,22,16,8];
                      const h = heights[i % heights.length];
                      const filled = progress > 0 && (i / 40) * 100 < progress;
                      return (
                        <div key={i} style={{
                          width: 3, height: h, borderRadius: 2, flexShrink: 0,
                          background: filled ? '#1565C0' : '#DBEAFE',
                          animation: isPlaying ? `wave${(i % 5) + 1} ${0.8 + (i % 3) * 0.2}s ease-in-out infinite` : 'none',
                          animationDelay: `${i * 0.02}s`,
                          transition: 'background 0.1s',
                        }} />
                      );
                    })}
                  </div>

                  <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600, flexShrink: 0 }}>01:48</span>
                </div>

                <div style={{ marginTop: 8, height: 3, background: '#EFF6FF', borderRadius: 2 }}>
                  <div style={{ height: '100%', width: `${progress}%`, background: '#1565C0', borderRadius: 2, transition: 'width 0.05s linear' }} />
                </div>
              </div>

              {/* Transcript snippet */}
              <div style={{ background: '#EFF6FF', borderRadius: 8, padding: '10px 14px' }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#1565C0', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>Transcript Preview</p>
                <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, margin: 0, fontStyle: 'italic' }}>
                  "Hi, I'm calling regarding an important matter and left you a detailed message. Please listen to the full voicemail..."
                </p>
              </div>
            </div>

            {/* Play Message CTA */}
            <a
              href={PLAY_MESSAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                width: '100%', padding: '16px', marginBottom: 16,
                background: 'linear-gradient(135deg, #FF6D00, #e65c00)',
                color: '#fff', border: 'none', borderRadius: 12,
                fontSize: 16, fontWeight: 700, cursor: 'pointer',
                textDecoration: 'none',
                boxShadow: '0 4px 20px rgba(255,109,0,0.4)',
                transition: 'transform 0.15s, box-shadow 0.15s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(255,109,0,0.5)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(255,109,0,0.4)'; }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" fill="rgba(255,255,255,0.25)"/>
                <path d="M10 8l6 4-6 4V8z" fill="white"/>
              </svg>
              Play Voice Message
            </a>

            {/* Footer notice */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 8 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" fill="#16a34a"/>
                <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span style={{ fontSize: 12, color: '#15803d' }}>Authenticated as <strong>{user?.email}</strong></span>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
