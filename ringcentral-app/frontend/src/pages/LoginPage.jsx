import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import api from '../utils/api';

const styles = {
  page: {
    minHeight: '100vh',
    background: '#f0f2f5',
    display: 'flex',
    flexDirection: 'column',
  },
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 32px',
    background: 'transparent',
  },
  logo: {
    fontSize: 22,
    fontWeight: 700,
    letterSpacing: '-0.3px',
    fontStyle: 'italic',
    transform: 'skewX(-6deg)',
    display: 'inline-block',
  },
  logoOrange: { color: '#FF6D00' },
  logoBlue: { color: '#1565C0' },
  navLinks: {
    display: 'flex',
    gap: 28,
  },
  navLink: {
    fontSize: 13,
    fontWeight: 600,
    color: '#374151',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    textDecoration: 'none',
  },
  main: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 16px',
  },
  card: {
    background: '#ffffff',
    borderRadius: 16,
    width: '100%',
    maxWidth: 480,
    boxShadow: '0 4px 32px rgba(0,0,0,0.08)',
    overflow: 'hidden',
  },
  cardBody: {
    padding: '48px 48px 36px',
  },
  iconWrap: {
    width: 72,
    height: 72,
    background: '#EFF6FF',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px',
  },
  title: {
    textAlign: 'center',
    fontSize: 22,
    fontWeight: 700,
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 1.6,
    marginBottom: 36,
  },
  label: {
    display: 'block',
    fontSize: 11,
    fontWeight: 700,
    color: '#6b7280',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  inputWrap: {
    marginBottom: 16,
  },
  input: {
    width: '100%',
    padding: '14px 16px',
    border: '1.5px solid #e5e7eb',
    borderRadius: 8,
    fontSize: 15,
    color: '#111827',
    background: '#f9fafb',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  },
  otpInput: {
    flex: 1,
    width: '100%',
    padding: '14px 16px',
    border: '1.5px solid #e5e7eb',
    borderRadius: 8,
    fontSize: 22,
    fontWeight: 700,
    color: '#1565C0',
    background: '#f9fafb',
    outline: 'none',
    letterSpacing: 8,
    textAlign: 'center',
    fontFamily: "'Courier New', monospace",
    transition: 'border-color 0.15s, box-shadow 0.15s',
  },
  resendBtn: {
    background: 'none',
    border: 'none',
    color: '#1565C0',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    padding: '4px 0',
    marginBottom: 16,
    display: 'block',
  },
  btn: {
    width: '100%',
    padding: '15px',
    background: '#1565C0',
    color: '#ffffff',
    border: 'none',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.15s, transform 0.1s',
    marginTop: 8,
  },
  btnDisabled: {
    background: '#9ca3af',
    cursor: 'not-allowed',
  },
  error: {
    background: '#FEF2F2',
    border: '1px solid #FECACA',
    borderRadius: 8,
    padding: '12px 14px',
    fontSize: 13,
    color: '#dc2626',
    marginBottom: 16,
  },
  success: {
    background: '#F0FDF4',
    border: '1px solid #BBF7D0',
    borderRadius: 8,
    padding: '12px 14px',
    fontSize: 13,
    color: '#16a34a',
    marginBottom: 16,
  },
  junkNotice: {
    background: '#FFFBEB',
    border: '1px solid #FDE68A',
    borderRadius: 8,
    padding: '10px 14px',
    fontSize: 12,
    color: '#92400E',
    marginTop: 12,
    textAlign: 'center',
    lineHeight: 1.5,
  },
  divider: {
    height: 1,
    background: '#f0f0f0',
    margin: '0',
  },
  cardFooter: {
    padding: '20px 48px',
    background: '#fafafa',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  footerLinks: {
    display: 'flex',
    gap: 24,
    marginBottom: 4,
  },
  footerLink: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: 500,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    cursor: 'pointer',
  },
  footerText: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
  },
};

export default function LoginPage() {
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [captchaChecked, setCaptchaChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [countdown, setCountdown] = useState(0);

  const navigate = useNavigate();
  const { login } = useAuth();

  function startCountdown() {
    setCountdown(60);
    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearInterval(interval); return 0; }
        return c - 1;
      });
    }, 1000);
  }

  async function handleSendOTP(e) {
    e?.preventDefault();
    setError('');
    if (!email.trim()) return setError('Please enter your business email address.');
    if (!captchaChecked) return setError('Please confirm you are not a robot.');

    setLoading(true);
    try {
      await api.post('/auth/send-otp', { email: email.trim() });
      setStep('otp');
      setInfo(`Verification code sent to ${email}`);
      startCountdown();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (countdown > 0) return;
    setError('');
    setInfo('');
    setOtp('');
    setLoading(true);
    try {
      await api.post('/auth/send-otp', { email: email.trim() });
      setInfo('New verification code sent.');
      startCountdown();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resend. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOTP(e) {
    e?.preventDefault();
    setError('');
    if (!otp.trim() || otp.length < 6) return setError('Please enter the 6-digit verification code.');

    setLoading(true);
    try {
      const res = await api.post('/auth/verify-otp', { email: email.trim(), otp: otp.trim() });
      login(res.data.token, res.data.email);
      navigate('/document');
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <div style={styles.logo}>
          <span style={styles.logoOrange}>Ring</span>
          <span style={styles.logoBlue}>Central</span>
        </div>
        <div style={styles.navLinks}>
          <a style={styles.navLink} href="#">Products</a>
          <a style={styles.navLink} href="#">Support</a>
        </div>
      </nav>

      <main style={styles.main}>
        <div style={styles.card}>
          <div style={styles.cardBody}>
            <div style={styles.iconWrap}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L4 6v6c0 5.25 3.5 10.15 8 11.25C16.5 22.15 20 17.25 20 12V6l-8-4z" fill="#BFDBFE" stroke="#1565C0" strokeWidth="1.5" strokeLinejoin="round"/>
                <path d="M9 12l2 2 4-4" stroke="#1565C0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>

            <h1 style={styles.title}>Security Verification</h1>
            <p style={styles.subtitle}>
              {step === 'email'
                ? 'Please verify your identity to access the secure voicemail portal.'
                : (<>
                  Enter the 6-digit code sent to {email}
                   <div style={styles.junkNotice}>
                    📬 if you can't find the email in your inbox folder Check your <strong>junk or spam folder</strong> and mark it as "Not Junk" to receive future codes in your inbox.
                  </div>
                </>)}
            </p>

            {error && <div style={styles.error}>⚠ {error}</div>}
            {info && !error && <div style={styles.success}>✓ {info}</div>}

            {step === 'email' ? (
              <div>
                <div style={styles.inputWrap}>
                  <label style={styles.label}>Business Email Address</label>
                  <input
                    style={styles.input}
                    type="email"
                    placeholder="user@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendOTP()}
                    onFocus={(e) => e.target.style.borderColor = '#1565C0'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    disabled={loading}
                    autoComplete="email"
                  />
                </div>

                <div
                  style={{
                    border: '1.5px solid #e5e7eb',
                    borderRadius: 8,
                    padding: '14px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 16,
                    background: '#f9fafb',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                  onClick={() => setCaptchaChecked(!captchaChecked)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 20,
                      height: 20,
                      border: captchaChecked ? 'none' : '2px solid #9ca3af',
                      borderRadius: 3,
                      background: captchaChecked ? '#1565C0' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      transition: 'all 0.15s',
                    }}>
                      {captchaChecked && (
                        <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
                          <path d="M1 5l3.5 3.5L11 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </div>
                    <span style={{ fontSize: 14, color: '#374151', fontWeight: 500 }}>I am not a robot</span>
                  </div>
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" opacity="0.5">
                    <path d="M16 4C9.373 4 4 9.373 4 16s5.373 12 12 12 12-5.373 12-12S22.627 4 16 4z" fill="#4A90D9" opacity="0.3"/>
                    <path d="M21 11l-2 8-3-4-4 2 3-9 6 3z" fill="#4A90D9"/>
                  </svg>
                </div>

                <button
                  style={{ ...styles.btn, ...(loading || !captchaChecked ? styles.btnDisabled : {}) }}
                  onClick={handleSendOTP}
                  disabled={loading || !captchaChecked}
                  onMouseEnter={(e) => { if (!loading && captchaChecked) e.target.style.background = '#1251A3'; }}
                  onMouseLeave={(e) => { if (!loading && captchaChecked) e.target.style.background = '#1565C0'; }}
                >
                  {loading ? 'Sending...' : 'Access Portal'}
                </button>
              </div>
            ) : (
              <div>
                <div style={styles.inputWrap}>
                  <label style={styles.label}>Verification Code</label>
                  <input
                    style={styles.otpInput}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    onKeyDown={(e) => e.key === 'Enter' && handleVerifyOTP()}
                    onFocus={(e) => e.target.style.borderColor = '#1565C0'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    disabled={loading}
                    autoFocus
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <button
                    style={{ ...styles.resendBtn, ...(countdown > 0 ? { color: '#9ca3af', cursor: 'not-allowed' } : {}) }}
                    onClick={handleResend}
                    disabled={countdown > 0 || loading}
                  >
                    {countdown > 0 ? `Resend code in ${countdown}s` : '↺ Resend code'}
                  </button>
                  <button
                    style={{ ...styles.resendBtn, color: '#6b7280' }}
                    onClick={() => { setStep('email'); setError(''); setInfo(''); setOtp(''); }}
                  >
                    ← Change email
                  </button>
                </div>

                <button
                  style={{ ...styles.btn, ...(loading || otp.length < 6 ? styles.btnDisabled : {}) }}
                  onClick={handleVerifyOTP}
                  disabled={loading || otp.length < 6}
                  onMouseEnter={(e) => { if (!loading && otp.length === 6) e.target.style.background = '#1251A3'; }}
                  onMouseLeave={(e) => { if (!loading && otp.length === 6) e.target.style.background = '#1565C0'; }}
                >
                  {loading ? 'Verifying...' : 'Verify & Access Portal'}
                </button>

              </div>
            )}
          </div>

          <div style={styles.divider} />
          <div style={styles.cardFooter}>
            <div style={styles.footerLinks}>
              <span style={styles.footerLink}>Privacy</span>
              <span style={styles.footerLink}>Terms</span>
              <span style={styles.footerLink}>Help</span>
            </div>
            <p style={styles.footerText}>Protected by industry-standard 256-bit SSL encryption.</p>
            <p style={styles.footerText}>© 2026 RingCentral, Inc.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
