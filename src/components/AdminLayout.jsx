import React, { useState } from 'react';
import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { baseUrl } from '../constants';
import { 
  LayoutDashboard, 
  Newspaper, 
  FolderOpen, 
  Image, 
  Megaphone, 
  Settings as SettingsIcon, 
  LogOut, 
  ExternalLink,
  Menu,
  X,
  UserCog,
  Camera,
  Trash2,
  Crop
} from 'lucide-react';
import AvatarCropModal from './AvatarCropModal';
import styles from '../styles/Admin.module.css';
import formStyles from '../styles/Forms.module.css';

export default function AdminLayout() {
  const { user, token, logout, updateProfile } = useAuth();
  const { settings } = useSettings();
  const toast = useToast();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Profile modal states
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileUsername, setProfileUsername] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePassword, setProfilePassword] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [deleteAvatar, setDeleteAvatar] = useState(false);
  const [cropSource, setCropSource] = useState('');
  const [isCropOpen, setIsCropOpen] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully.');
    navigate('/');
  };

  const openProfileModal = () => {
    setProfileName(user?.name || '');
    setProfileUsername(user?.username || '');
    setProfileEmail(user?.email || '');
    setProfilePassword('');
    setAvatarFile(null);
    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarPreview('');
    setDeleteAvatar(false);
    setCropSource('');
    setIsCropOpen(false);
    setIsProfileOpen(true);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setCropSource(objectUrl);
    setIsCropOpen(true);
    e.target.value = '';
  };

  const handleAdjustExistingAvatar = async () => {
    const targetSrc = avatarPreview || savedAvatarUrl;
    if (!targetSrc) return;
    try {
      if (targetSrc.startsWith('blob:')) {
        setCropSource(targetSrc);
        setIsCropOpen(true);
        return;
      }
      const res = await fetch(targetSrc);
      const blob = await res.blob();
      const localUrl = URL.createObjectURL(blob);
      setCropSource(localUrl);
      setIsCropOpen(true);
    } catch (err) {
      console.error(err);
      toast.error('Could not open image for cropping.');
    }
  };

  const handleCropApply = (croppedFile, previewUrl) => {
    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }
    if (cropSource && cropSource.startsWith('blob:') && cropSource !== previewUrl && cropSource !== avatarPreview) {
      URL.revokeObjectURL(cropSource);
    }
    setAvatarFile(croppedFile);
    setAvatarPreview(previewUrl);
    setDeleteAvatar(false);
    setCropSource('');
    setIsCropOpen(false);
  };

  const handleCropCancel = () => {
    if (cropSource && cropSource.startsWith('blob:') && cropSource !== avatarPreview) {
      URL.revokeObjectURL(cropSource);
    }
    setCropSource('');
    setIsCropOpen(false);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileUsername.trim() || !profileEmail.trim()) {
      toast.error('Username and email are required.');
      return;
    }
    if (profilePassword && profilePassword.trim().length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }

    const hasProfileChanges =
      profileName.trim() !== (user?.name || '').trim() ||
      profileUsername.trim() !== (user?.username || '').trim() ||
      profileEmail.trim() !== (user?.email || '').trim() ||
      Boolean(profilePassword.trim()) ||
      Boolean(avatarFile) ||
      (deleteAvatar && Boolean(user?.avatar));

    if (!hasProfileChanges) {
      toast.info('No changes to save.');
      return;
    }

    setSavingProfile(true);
    try {
      const formData = new FormData();
      formData.append('name', profileName.trim());
      formData.append('username', profileUsername.trim());
      formData.append('email', profileEmail.trim());
      formData.append('password', profilePassword.trim());
      formData.append('delete_avatar', deleteAvatar ? 'true' : 'false');
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }

      const res = await fetch(`${baseUrl}/api/auth/profile`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        updateProfile(data.user, data.token);
        toast.success(data.message || 'Profile updated successfully.');
        if (avatarPreview) {
          URL.revokeObjectURL(avatarPreview);
        }
        setIsProfileOpen(false);
      } else {
        toast.error(data.error || 'Failed to update profile.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error updating profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const getActiveClassName = ({ isActive }) => {
    return isActive ? styles.menuLinkActive : styles.menuLink;
  };

  const closeMobileNav = () => setMobileNavOpen(false);
  const displayName = user?.name || user?.username || 'Admin';
  const firstLetter = displayName.charAt(0).toUpperCase();
  const savedAvatarUrl = user?.avatar
    ? (user.avatar.startsWith('http') ? user.avatar : `${baseUrl}/${user.avatar.replace(/^\//, '')}`)
    : '';
  const activeModalAvatar = !deleteAvatar ? (avatarPreview || savedAvatarUrl) : '';

  return (
    <div className={styles.adminWrapper}>
      {mobileNavOpen && (
        <div className={styles.sidebarBackdrop} onClick={closeMobileNav} />
      )}

      {/* Sidebar Panel */}
      <aside className={`${styles.sidebar} ${mobileNavOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarBrand}>
          <span className={styles.brandText}>
            {settings?.site_name_en ? settings.site_name_en : 'Sajha News'}
          </span>
          <span className={styles.brandSub}>Admin Control</span>
        </div>

        <ul className={styles.sidebarMenu}>
          <li>
            <NavLink to="/admin/dashboard" className={getActiveClassName} onClick={closeMobileNav}>
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/news" className={getActiveClassName} onClick={closeMobileNav}>
              <Newspaper size={20} />
              <span>Manage News</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/categories" className={getActiveClassName} onClick={closeMobileNav}>
              <FolderOpen size={20} />
              <span>Categories</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/gallery" className={getActiveClassName} onClick={closeMobileNav}>
              <Image size={20} />
              <span>Photo Gallery</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/ads" className={getActiveClassName} onClick={closeMobileNav}>
              <Megaphone size={20} />
              <span>Advertisements</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/settings" className={getActiveClassName} onClick={closeMobileNav}>
              <SettingsIcon size={20} />
              <span>Website Settings</span>
            </NavLink>
          </li>
        </ul>

        <button onClick={handleLogout} className={styles.logoutButton}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main Panel Area */}
      <main className={styles.mainPanel}>
        {/* Top Header */}
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <button
              type="button"
              className={styles.mobileMenuBtn}
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              aria-label="Toggle Menu"
            >
              {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className={styles.headerTitle}>Control Center</div>
          </div>
          
          <div className={styles.headerRight}>
            <Link to="/" className={styles.visitSite} target="_blank">
              <span>View Portal</span>
              <ExternalLink size={14} />
            </Link>
            
            <button
              type="button"
              onClick={openProfileModal}
              className={styles.userProfileBtn}
              title="Edit Admin Profile"
            >
              {savedAvatarUrl ? (
                <img src={savedAvatarUrl} alt={displayName} className={styles.userAvatarImg} />
              ) : (
                <div className={styles.userAvatar}>{firstLetter}</div>
              )}
              <span style={{ fontWeight: '600' }}>{displayName}</span>
            </button>
          </div>
        </header>

        {/* Dynamic Viewport */}
        <div className={styles.viewport}>
          <Outlet />
        </div>
      </main>

      {/* Edit Profile Modal */}
      {isProfileOpen && (
        <div className={formStyles.modalOverlay} onClick={() => !savingProfile && setIsProfileOpen(false)}>
          <div className={formStyles.modal} style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
            <div className={formStyles.modalHeader}>
              <h3 className={formStyles.modalTitle} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <UserCog size={20} style={{ color: 'var(--primary)' }} />
                <span>Admin Profile</span>
              </h3>
              <button
                type="button"
                className={formStyles.modalClose}
                onClick={() => setIsProfileOpen(false)}
                disabled={savingProfile}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleProfileSave}>
              <div className={formStyles.modalBody}>
                {/* Profile Photo Upload / Delete */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem', marginBottom: '1.35rem', padding: '0.85rem', borderRadius: '10px', backgroundColor: 'var(--bg-body)', border: '1px solid var(--border-light)' }}>
                  {activeModalAvatar ? (
                    <img
                      src={activeModalAvatar}
                      alt="Profile avatar"
                      style={{ width: '68px', height: '68px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary-border-light)', flexShrink: 0 }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '68px',
                        height: '68px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--primary)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.6rem',
                        fontWeight: '800',
                        fontFamily: 'var(--font-heading)',
                        flexShrink: 0
                      }}
                    >
                      {firstLetter}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-main)' }}>Profile Photo</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                      <label
                        className={`${formStyles.btn} ${formStyles.btnSecondary}`}
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', cursor: 'pointer', marginBottom: 0 }}
                      >
                        <Camera size={14} />
                        <span>{activeModalAvatar ? 'Change Photo' : 'Upload Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarChange}
                          disabled={savingProfile}
                          style={{ display: 'none' }}
                        />
                      </label>

                      {(savedAvatarUrl || avatarPreview) && !deleteAvatar && (
                        <>
                          <button
                            type="button"
                            onClick={handleAdjustExistingAvatar}
                            disabled={savingProfile}
                            className={`${formStyles.btn} ${formStyles.btnSecondary}`}
                            style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                          >
                            <Crop size={14} />
                            <span>Adjust / Crop</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (avatarPreview) {
                                URL.revokeObjectURL(avatarPreview);
                              }
                              setAvatarFile(null);
                              setAvatarPreview('');
                              setDeleteAvatar(true);
                            }}
                            disabled={savingProfile}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.3rem',
                              padding: '0.35rem 0.7rem',
                              fontSize: '0.8rem',
                              fontWeight: '600',
                              borderRadius: '6px',
                              backgroundColor: '#fee2e2',
                              color: '#dc2626',
                              border: '1px solid #fca5a5',
                              cursor: 'pointer'
                            }}
                          >
                            <Trash2 size={14} />
                            <span>Delete Photo</span>
                          </button>
                        </>
                      )}

                      {deleteAvatar && savedAvatarUrl && (
                        <button
                          type="button"
                          onClick={() => setDeleteAvatar(false)}
                          disabled={savingProfile}
                          style={{
                            padding: '0.35rem 0.7rem',
                            fontSize: '0.8rem',
                            fontWeight: '600',
                            borderRadius: '6px',
                            backgroundColor: '#ffffff',
                            color: 'var(--text-main)',
                            border: '1px solid var(--border-color)',
                            cursor: 'pointer'
                          }}
                        >
                          Undo Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className={formStyles.formGroup}>
                  <label className={formStyles.label}>Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter full name"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className={formStyles.input}
                    disabled={savingProfile}
                  />
                </div>

                <div className={formStyles.formGroup}>
                  <label className={formStyles.label}>Username</label>
                  <input
                    type="text"
                    placeholder="Enter username"
                    value={profileUsername}
                    onChange={(e) => setProfileUsername(e.target.value)}
                    className={formStyles.input}
                    disabled={savingProfile}
                  />
                </div>

                <div className={formStyles.formGroup}>
                  <label className={formStyles.label}>Email (Used for Login & Password Reset OTP)</label>
                  <input
                    type="email"
                    placeholder="Enter email"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className={formStyles.input}
                    disabled={savingProfile}
                  />
                </div>

                <div className={formStyles.formGroup} style={{ marginBottom: 0 }}>
                  <label className={formStyles.label}>New Password (Optional)</label>
                  <input
                    type="password"
                    placeholder="Leave blank to keep current password"
                    value={profilePassword}
                    onChange={(e) => setProfilePassword(e.target.value)}
                    className={formStyles.input}
                    disabled={savingProfile}
                  />
                </div>
              </div>

              <div className={formStyles.modalFooter}>
                <button
                  type="button"
                  onClick={() => setIsProfileOpen(false)}
                  className={`${formStyles.btn} ${formStyles.btnSecondary}`}
                  disabled={savingProfile}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`${formStyles.btn} ${formStyles.btnPrimary}`}
                  disabled={savingProfile}
                >
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Circular Avatar Cropper Modal */}
      <AvatarCropModal
        isOpen={isCropOpen}
        imageSrc={cropSource}
        onCancel={handleCropCancel}
        onApply={handleCropApply}
      />
    </div>
  );
}
