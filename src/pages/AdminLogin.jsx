import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { baseUrl } from '../constants';
import { Lock, User, Eye, EyeOff, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Home from './Home';
import Footer from '../components/Footer';
import styles from '../styles/Forms.module.css';

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        navigate('/');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!username.trim() || !password.trim()) {
      toast.error('Please fill in all fields.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username: username.trim(), password: password.trim() })
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Login successful.');
        login(data.token, data.user);
        if (location.pathname === '/login' || location.pathname === '/admin/login' || location.pathname === '/admin') {
          navigate('/admin/dashboard', { replace: true });
        }
      } else {
        toast.error(data.error || 'Login failed. Please check credentials.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network connection failed. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'relative',
      height: '100vh',
      overflow: 'hidden'
    }}>
      {/* Live Home page rendered behind the modal */}
      <div
        aria-hidden="true"
        style={{
          height: '100vh',
          overflow: 'hidden',
          filter: 'blur(3px)',
          pointerEvents: 'none',
          userSelect: 'none'
        }}
      >
        <Navbar />
        <Home />
        <Footer />
      </div>

      {/* Modal Overlay */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-login-modal-title"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(15, 23, 42, 0.48)',
          backdropFilter: 'blur(6px)',
          padding: '1.5rem'
        }}
      >
        <div style={{
          position: 'relative',
          width: '100%',
          maxWidth: '410px',
          borderRadius: 'var(--radius-lg)',
          padding: '2.25rem 2rem',
          boxShadow: '0 24px 50px rgba(15, 23, 42, 0.25)',
          backgroundColor: '#ffffff',
          border: '1px solid var(--border-color)'
        }}>
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="Close login modal and return to portal"
            title="Back to News Portal"
            style={{
              position: 'absolute',
              top: '14px',
              right: '14px',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              border: '1px solid var(--border-color)',
              backgroundColor: '#f8fafc',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={16} />
          </button>

          {/* Logo/Icon */}
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div style={{
              display: 'inline-flex',
              width: '58px',
              height: '58px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary-bg-light)',
              color: 'var(--primary)',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '0.9rem',
              border: '1px solid var(--primary-border-light)'
            }}>
              <Lock size={26} />
            </div>
            <h2 id="admin-login-modal-title" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-main)', fontSize: '1.45rem', fontWeight: '800' }}>
              Admin Login
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
              Sign in to access the Admin Dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Username or Email */}
            <div className={styles.formGroup}>
              <label className={styles.label} style={{ color: 'var(--text-muted)' }}>Username or Email</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="Enter username or email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={styles.input}
                  style={{ paddingLeft: '2.5rem', backgroundColor: '#ffffff', borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
                  disabled={loading}
                  autoFocus
                />
              </div>
            </div>

            {/* Password */}
            <div className={styles.formGroup} style={{ marginBottom: '0.75rem' }}>
              <label className={styles.label} style={{ color: 'var(--text-muted)' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={styles.input}
                  style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem', backgroundColor: '#ffffff', borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.4rem' }}>
              <Link to="/admin/forgot-password" style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: '600', textDecoration: 'none' }}>
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              className={`${styles.btn} ${styles.btnPrimary}`}
              style={{ width: '100%', padding: '0.85rem', cursor: 'pointer' }}
              disabled={loading}
            >
              {loading ? 'Verifying Session...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
