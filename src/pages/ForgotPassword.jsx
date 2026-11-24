import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { baseUrl } from '../constants';
import { useToast } from '../context/ToastContext';
import { HelpCircle, User, ArrowLeft, ShieldCheck, Key, Eye, EyeOff } from 'lucide-react';
import styles from '../styles/Forms.module.css';

export default function ForgotPassword() {
  const toast = useToast();
  const navigate = useNavigate();

  const [identity, setIdentity] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();

    if (!identity.trim()) {
      toast.error('Please enter your username or email address.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${baseUrl}/api/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username: identity.trim() })
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || '6-digit OTP sent to your email.');
        setOtpSent(true);
      } else {
        toast.error(data.error || 'Failed to send OTP email.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network connection failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetWithOtp = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp.trim())) {
      toast.error('Please enter the 6-digit OTP code from your email.');
      return;
    }

    if (password.trim().length < 6) {
      toast.error('New password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${baseUrl}/api/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ otp: otp.trim(), password: password.trim() })
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Password reset successfully!');
        setTimeout(() => navigate('/admin/login'), 1200);
      } else {
        toast.error(data.error || 'Invalid or expired OTP code.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network connection failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
      padding: '1.5rem'
    }}>
      <div className="glass" style={{
        width: '100%',
        maxWidth: '420px',
        borderRadius: 'var(--radius-lg)',
        padding: '2.5rem',
        boxShadow: 'var(--shadow-lg), 0 20px 40px rgba(0, 0, 0, 0.03)',
        backgroundColor: '#ffffff',
        border: '1px solid var(--border-color)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: 'var(--primary-soft)',
            color: 'var(--primary)',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1rem',
            border: '1px solid var(--primary-border-light)'
          }}>
            {otpSent ? <ShieldCheck size={28} /> : <HelpCircle size={28} />}
          </div>
          <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-main)', fontSize: '1.5rem', fontWeight: '800' }}>
            {otpSent ? 'Verify OTP & Reset' : 'Forgot Password'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            {otpSent
              ? 'Enter the 6-digit OTP sent to your email and set a new password'
              : 'Enter your username or email to receive a 6-digit OTP code'}
          </p>
        </div>

        {!otpSent ? (
          <form onSubmit={handleSendOtp}>
            <div className={styles.formGroup} style={{ marginBottom: '1.5rem' }}>
              <label className={styles.label} style={{ color: 'var(--text-muted)' }}>Username or Email</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="Enter your username or email"
                  value={identity}
                  onChange={(e) => setIdentity(e.target.value)}
                  className={styles.input}
                  style={{ paddingLeft: '2.5rem', backgroundColor: '#ffffff', borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              className={`${styles.btn} ${styles.btnPrimary}`}
              style={{ width: '100%', padding: '0.85rem', marginBottom: '1.25rem', cursor: 'pointer' }}
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Reset Password'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetWithOtp}>
            <div className={styles.formGroup} style={{ marginBottom: '1.15rem' }}>
              <label className={styles.label} style={{ color: 'var(--text-muted)' }}>6-Digit OTP Code</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className={styles.input}
                style={{
                  backgroundColor: '#ffffff',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-main)',
                  fontFamily: 'monospace',
                  fontSize: '1.15rem',
                  fontWeight: '700',
                  letterSpacing: '6px',
                  textAlign: 'center'
                }}
                disabled={loading}
              />
            </div>

            <div className={styles.formGroup} style={{ marginBottom: '1.15rem' }}>
              <label className={styles.label} style={{ color: 'var(--text-muted)' }}>New Password</label>
              <div style={{ position: 'relative' }}>
                <Key size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={styles.input}
                  style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem', backgroundColor: '#ffffff', borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className={styles.formGroup} style={{ marginBottom: '1.5rem' }}>
              <label className={styles.label} style={{ color: 'var(--text-muted)' }}>Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <Key size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={styles.input}
                  style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem', backgroundColor: '#ffffff', borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className={`${styles.btn} ${styles.btnPrimary}`}
              style={{ width: '100%', padding: '0.85rem', marginBottom: '0.75rem', cursor: 'pointer' }}
              disabled={loading}
            >
              {loading ? 'Resetting Password...' : 'Reset Password'}
            </button>

            <button
              type="button"
              onClick={handleSendOtp}
              className={`${styles.btn} ${styles.btnSecondary}`}
              style={{ width: '100%', marginBottom: '1.25rem' }}
              disabled={loading}
            >
              Resend OTP Code
            </button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
          <Link to="/admin/login" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            color: 'var(--primary)',
            fontWeight: '600',
            fontSize: '0.875rem',
            textDecoration: 'none'
          }}>
            <ArrowLeft size={16} /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
