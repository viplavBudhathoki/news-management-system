import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { baseUrl } from '../constants';
import { Save, Key } from 'lucide-react';
import styles from '../styles/Admin.module.css';
import formStyles from '../styles/Forms.module.css';

export default function AdminSettings() {
  const { token, updateProfile } = useAuth();
  const { settings, refreshSettings } = useSettings();
  const toast = useToast();

  // Settings form states
  const [siteNameEn, setSiteNameEn] = useState('');
  const [siteNameNe, setSiteNameNe] = useState('');
  const [aboutUsEn, setAboutUsEn] = useState('');
  const [aboutUsNe, setAboutUsNe] = useState('');
  const [privacyPolicyEn, setPrivacyPolicyEn] = useState('');
  const [privacyPolicyNe, setPrivacyPolicyNe] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [addressEn, setAddressEn] = useState('');
  const [addressNe, setAddressNe] = useState('');
  const [facebook, setFacebook] = useState('');
  const [instagram, setInstagram] = useState('');
  const [copyright, setCopyright] = useState('');
  
  // File inputs
  const [logoFile, setLogoFile] = useState(null);
  const [logoSize, setLogoSize] = useState(52);
  const [faviconFile, setFaviconFile] = useState(null);
  const [deleteLogo, setDeleteLogo] = useState(false);
  const [deleteFavicon, setDeleteFavicon] = useState(false);

  // Settings feedback
  const [savingSettings, setSavingSettings] = useState(false);

  // Password form states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Password feedback
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (settings) {
      setSiteNameEn(settings.site_name_en || '');
      setSiteNameNe(settings.site_name_ne || '');
      setAboutUsEn(settings.about_us_en || '');
      setAboutUsNe(settings.about_us_ne || '');
      setPrivacyPolicyEn(settings.privacy_policy_en || '');
      setPrivacyPolicyNe(settings.privacy_policy_ne || '');
      setContactEmail(settings.contact_email || '');
      setContactPhone(settings.contact_phone || '');
      setAddressEn(settings.address_en || '');
      setAddressNe(settings.address_ne || '');
      setFacebook(settings.facebook || '');
      setInstagram(settings.instagram || '');
      setCopyright(settings.copyright || '');
      setLogoSize(settings.logo_size || 52);
    }
  }, [settings]);

  const handleSettingsSubmit = async (e) => {
    e.preventDefault();

    if (!siteNameEn.trim() || !siteNameNe.trim()) {
      toast.error('Site Name is required in both English and Nepali.');
      return;
    }

    const hasSettingsChanges =
      siteNameEn.trim() !== (settings?.site_name_en || '').trim() ||
      siteNameNe.trim() !== (settings?.site_name_ne || '').trim() ||
      aboutUsEn.trim() !== (settings?.about_us_en || '').trim() ||
      aboutUsNe.trim() !== (settings?.about_us_ne || '').trim() ||
      privacyPolicyEn.trim() !== (settings?.privacy_policy_en || '').trim() ||
      privacyPolicyNe.trim() !== (settings?.privacy_policy_ne || '').trim() ||
      contactEmail.trim() !== (settings?.contact_email || '').trim() ||
      contactPhone.trim() !== (settings?.contact_phone || '').trim() ||
      addressEn.trim() !== (settings?.address_en || '').trim() ||
      addressNe.trim() !== (settings?.address_ne || '').trim() ||
      facebook.trim() !== (settings?.facebook || '').trim() ||
      instagram.trim() !== (settings?.instagram || '').trim() ||
      copyright.trim() !== (settings?.copyright || '').trim() ||
      logoSize !== (settings?.logo_size || 52) ||
      Boolean(logoFile) ||
      Boolean(faviconFile) ||
      (deleteLogo && Boolean(settings?.logo)) ||
      (deleteFavicon && Boolean(settings?.favicon));

    if (!hasSettingsChanges) {
      toast.info('No changes to save.');
      return;
    }

    setSavingSettings(true);

    const formData = new FormData();
    formData.append('site_name_en', siteNameEn.trim());
    formData.append('site_name_ne', siteNameNe.trim());
    formData.append('about_us_en', aboutUsEn.trim());
    formData.append('about_us_ne', aboutUsNe.trim());
    formData.append('privacy_policy_en', privacyPolicyEn.trim());
    formData.append('privacy_policy_ne', privacyPolicyNe.trim());
    formData.append('contact_email', contactEmail.trim());
    formData.append('contact_phone', contactPhone.trim());
    formData.append('address_en', addressEn.trim());
    formData.append('address_ne', addressNe.trim());
    formData.append('facebook', facebook.trim());
    formData.append('instagram', instagram.trim());
    formData.append('copyright', copyright.trim());

    formData.append('delete_logo', deleteLogo ? 'true' : 'false');
    formData.append('delete_favicon', deleteFavicon ? 'true' : 'false');
    formData.append('logo_size', String(logoSize));

    if (logoFile) {
      formData.append('logo', logoFile);
    }
    if (faviconFile) {
      formData.append('favicon', faviconFile);
    }

    try {
      const res = await fetch(`${baseUrl}/api/settings`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Settings updated successfully.');
        setDeleteLogo(false);
        setDeleteFavicon(false);
        setLogoFile(null);
        setFaviconFile(null);
        refreshSettings();
      } else {
        toast.error(data.error || 'Failed to update settings.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to save settings due to network failure.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill in all password fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long.');
      return;
    }

    setSavingPw(true);

    try {
      const res = await fetch(`${baseUrl}/api/auth/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword
        })
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Password changed successfully.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        if (data.token) {
          updateProfile(data.user, data.token);
        }
      } else {
        toast.error(data.error || 'Failed to change password.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to change password due to network error.');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className={styles.settingsGrid}>
      
      {/* General Settings */}
      <div className={styles.cardContainer} style={{ padding: '2rem' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: '700', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
          General Portal Settings
        </h2>

        <form onSubmit={handleSettingsSubmit}>
          {/* Site Names */}
          <div className={formStyles.row}>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>Website Name (English)</label>
              <input
                type="text"
                value={siteNameEn}
                onChange={(e) => setSiteNameEn(e.target.value)}
                className={formStyles.input}
                disabled={savingSettings}
              />
            </div>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>Website Name (Nepali)</label>
              <input
                type="text"
                value={siteNameNe}
                onChange={(e) => setSiteNameNe(e.target.value)}
                className={formStyles.input}
                disabled={savingSettings}
              />
            </div>
          </div>

          {/* File Uploads */}
          <div className={formStyles.row}>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>Website Logo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  setLogoFile(e.target.files[0] || null);
                  setDeleteLogo(false);
                }}
                className={formStyles.input}
                disabled={savingSettings}
              />
              {settings?.logo && !deleteLogo && (
                <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <img
                      src={`${baseUrl}/${settings.logo}`}
                      alt="Logo preview"
                      style={{ height: `${logoSize}px`, maxWidth: '100%', objectFit: 'contain', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '4px', background: '#fff' }}
                    />
                    <button 
                      type="button"
                      onClick={() => {
                        setDeleteLogo(true);
                        setLogoFile(null);
                      }}
                      style={{
                        background: '#fee2e2',
                        color: '#ef4444',
                        border: '1px solid #fca5a5',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        cursor: 'pointer'
                      }}
                    >
                      Delete Logo
                    </button>
                  </div>
                </div>
              )}
              <div style={{ marginTop: '0.85rem', padding: '0.75rem', backgroundColor: 'var(--bg-body)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', fontSize: '0.82rem', fontWeight: '600' }}>
                  <span>Logo Size: {logoSize}px</span>
                  <button
                    type="button"
                    onClick={() => setLogoSize(52)}
                    style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '600' }}
                  >
                    Reset (52px)
                  </button>
                </div>
                <input
                  type="range"
                  min={48}
                  max={140}
                  step={2}
                  value={logoSize}
                  onChange={(e) => setLogoSize(Number(e.target.value))}
                  disabled={savingSettings}
                  style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
                />
              </div>
              {deleteLogo && (
                <div style={{ marginTop: '0.5rem', color: '#ef4444', fontSize: '0.8rem', fontWeight: '600' }}>
                  Logo scheduled to be deleted upon saving.
                  <button 
                    type="button" 
                    onClick={() => setDeleteLogo(false)} 
                    style={{
                      background: '#f1f5f9',
                      color: 'var(--text-main)',
                      border: '1px solid var(--border-color)',
                      padding: '0.15rem 0.35rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      marginLeft: '0.5rem',
                      cursor: 'pointer'
                    }}
                  >
                    Undo
                  </button>
                </div>
              )}
            </div>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>Favicon (Shortcut Icon)</label>
              <input
                type="file"
                accept="image/*,.ico"
                onChange={(e) => {
                  setFaviconFile(e.target.files[0] || null);
                  setDeleteFavicon(false);
                }}
                className={formStyles.input}
                disabled={savingSettings}
              />
              {settings?.favicon && !deleteFavicon && (
                <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <img src={`${baseUrl}/${settings.favicon}`} alt="Favicon preview" style={{ height: '24px', width: '24px', objectFit: 'contain' }} />
                  <button 
                    type="button"
                    onClick={() => {
                      setDeleteFavicon(true);
                      setFaviconFile(null);
                    }}
                    style={{
                      background: '#fee2e2',
                      color: '#ef4444',
                      border: '1px solid #fca5a5',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      cursor: 'pointer'
                    }}
                  >
                    Delete Favicon
                  </button>
                </div>
              )}
              {deleteFavicon && (
                <div style={{ marginTop: '0.5rem', color: '#ef4444', fontSize: '0.8rem', fontWeight: '600' }}>
                  Favicon scheduled to be deleted upon saving.
                  <button 
                    type="button" 
                    onClick={() => setDeleteFavicon(false)} 
                    style={{
                      background: '#f1f5f9',
                      color: 'var(--text-main)',
                      border: '1px solid var(--border-color)',
                      padding: '0.15rem 0.35rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      marginLeft: '0.5rem',
                      cursor: 'pointer'
                    }}
                  >
                    Undo
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Contact Details */}
          <div className={formStyles.row}>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>Contact Phone</label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className={formStyles.input}
                disabled={savingSettings}
              />
            </div>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>Contact Email</label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className={formStyles.input}
                disabled={savingSettings}
              />
            </div>
          </div>

          {/* Addresses */}
          <div className={formStyles.row}>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>Address (English)</label>
              <input
                type="text"
                value={addressEn}
                onChange={(e) => setAddressEn(e.target.value)}
                className={formStyles.input}
                disabled={savingSettings}
              />
            </div>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>Address (Nepali)</label>
              <input
                type="text"
                value={addressNe}
                onChange={(e) => setAddressNe(e.target.value)}
                className={formStyles.input}
                disabled={savingSettings}
              />
            </div>
          </div>

          {/* Socials & Copyright */}
          <div className={formStyles.row}>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>Facebook Page URL</label>
              <input
                type="url"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                className={formStyles.input}
                disabled={savingSettings}
              />
            </div>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>Instagram URL</label>
              <input
                type="url"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className={formStyles.input}
                disabled={savingSettings}
              />
            </div>
          </div>

          <div className={formStyles.formGroup}>
            <label className={formStyles.label}>Copyright text</label>
            <input
              type="text"
              value={copyright}
              onChange={(e) => setCopyright(e.target.value)}
              className={formStyles.input}
              disabled={savingSettings}
            />
          </div>

          {/* About Us Description */}
          <div className={formStyles.row}>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>About Us (English)</label>
              <textarea
                value={aboutUsEn}
                onChange={(e) => setAboutUsEn(e.target.value)}
                className={formStyles.textarea}
                disabled={savingSettings}
              />
            </div>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>About Us (Nepali)</label>
              <textarea
                value={aboutUsNe}
                onChange={(e) => setAboutUsNe(e.target.value)}
                className={formStyles.textarea}
                disabled={savingSettings}
              />
            </div>
          </div>

          {/* Privacy Policy */}
          <div className={formStyles.row}>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>Privacy Policy (English)</label>
              <textarea
                value={privacyPolicyEn}
                onChange={(e) => setPrivacyPolicyEn(e.target.value)}
                className={formStyles.textarea}
                disabled={savingSettings}
              />
            </div>
            <div className={formStyles.formGroup}>
              <label className={formStyles.label}>Privacy Policy (Nepali)</label>
              <textarea
                value={privacyPolicyNe}
                onChange={(e) => setPrivacyPolicyNe(e.target.value)}
                className={formStyles.textarea}
                disabled={savingSettings}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button
              type="submit"
              className={`${formStyles.btn} ${formStyles.btnPrimary}`}
              disabled={savingSettings}
            >
              <Save size={16} /> {savingSettings ? 'Saving Settings...' : 'Save All Settings'}
            </button>
          </div>
        </form>
      </div>

      {/* Change Password Block */}
      <div className={styles.cardContainer} style={{ padding: '2rem' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: '700', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Key size={18} style={{ color: 'var(--primary)' }} />
          <span>Security Credentials</span>
        </h2>

        <form onSubmit={handlePasswordSubmit}>
          <div className={formStyles.formGroup}>
            <label className={formStyles.label}>Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={formStyles.input}
              disabled={savingPw}
            />
          </div>

          <div className={formStyles.formGroup}>
            <label className={formStyles.label}>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={formStyles.input}
              disabled={savingPw}
            />
          </div>

          <div className={formStyles.formGroup} style={{ marginBottom: '1.5rem' }}>
            <label className={formStyles.label}>Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={formStyles.input}
              disabled={savingPw}
            />
          </div>

          <button
            type="submit"
            className={`${formStyles.btn} ${formStyles.btnPrimary}`}
            style={{ width: '100%' }}
            disabled={savingPw}
          >
            {savingPw ? 'Updating Password...' : 'Change Password'}
          </button>
        </form>
      </div>

    </div>
  );
}
