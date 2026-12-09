import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { baseUrl } from '../constants';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import styles from '../styles/Admin.module.css';
import formStyles from '../styles/Forms.module.css';

export default function AdminAds() {
  const { token } = useAuth();
  const toast = useToast();
  
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAd, setEditingAd] = useState(null);
  
  // Form fields
  const [title, setTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [position, setPosition] = useState('header');
  const [status, setStatus] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAds = useCallback(async () => {
    try {
      const res = await fetch(`${baseUrl}/api/advertisements`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAds(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchAds();
  }, [fetchAds]);

  const openAddModal = () => {
    setEditingAd(null);
    setTitle('');
    setLinkUrl('');
    setPosition('header');
    setStatus(true);
    setImageFile(null);
    setIsModalOpen(true);
  };

  const openEditModal = (ad) => {
    setEditingAd(ad);
    setTitle(ad.title);
    setLinkUrl(ad.link_url || '');
    setPosition(ad.position);
    setStatus(Number(ad.status) === 1);
    setImageFile(null);
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Advertisement title is required.');
      return;
    }

    if (!editingAd && !imageFile) {
      toast.error('Please select an advertisement banner image or video.');
      return;
    }

    if (
      editingAd &&
      title.trim() === (editingAd.title || '').trim() &&
      linkUrl.trim() === (editingAd.link_url || '').trim() &&
      position === editingAd.position &&
      status === (Number(editingAd.status) === 1) &&
      !imageFile
    ) {
      toast.info('No changes to save.');
      return;
    }

    setSubmitting(true);

    const formData = new FormData();
    if (editingAd) {
      formData.append('id', editingAd.id);
    }
    formData.append('title', title.trim());
    formData.append('link_url', linkUrl.trim());
    formData.append('position', position);
    formData.append('status', status ? '1' : '0');
    
    if (imageFile) {
      formData.append('image_url', imageFile);
    }

    try {
      const res = await fetch(`${baseUrl}/api/advertisements`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Advertisement saved successfully.');
        fetchAds();
        setIsModalOpen(false);
      } else {
        toast.error(data.error || 'Failed to save advertisement.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to save advertisement due to network failure.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id, title) => {
    setDeleteTarget({ id, title });
  };

  const confirmDeleteAd = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const res = await fetch(`${baseUrl}/api/advertisements/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Advertisement deleted successfully.');
        setDeleteTarget(null);
        fetchAds();
      } else {
        toast.error(data.error || 'Failed to delete advertisement.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error deleting advertisement.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <div className="shimmer-loading" style={{ height: '350px', borderRadius: '12px' }}></div>;
  }

  return (
    <div>
      <div className={styles.viewHeader}>
        <h1 className={styles.viewTitle}>Manage Advertisements</h1>
        <button onClick={openAddModal} className={`${formStyles.btn} ${formStyles.btnPrimary}`}>
          <Plus size={16} /> Add Advertisement
        </button>
      </div>

      <div className={styles.cardContainer}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Banner Preview</th>
                <th>Title / Description</th>
                <th>Placement Position</th>
                <th>Target Link URL</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {ads.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No advertisements created yet. Click "Add Advertisement" to create one.
                  </td>
                </tr>
              ) : (
                ads.map((ad) => {
                  const imageUrl = ad.image_url.startsWith('http')
                    ? ad.image_url
                    : `${baseUrl}/${ad.image_url.replace(/^\//, '')}`;
                  return (
                    <tr key={ad.id}>
                      <td>
                        {/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(imageUrl) ? (
                          <video
                            src={imageUrl}
                            muted
                            loop
                            playsInline
                            autoPlay
                            style={{ width: '120px', height: '50px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border-color)' }}
                          />
                        ) : (
                          <img 
                            src={imageUrl} 
                            alt={ad.title} 
                            style={{ width: '120px', height: '50px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border-color)' }} 
                          />
                        )}
                      </td>
                      <td style={{ fontWeight: '600' }}>{ad.title}</td>
                      <td>
                        <span style={{
                          padding: '0.25rem 0.5rem',
                          backgroundColor: '#f1f5f9',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.8rem',
                          fontWeight: '700',
                          textTransform: 'uppercase'
                        }}>
                          {ad.position}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {ad.link_url ? <a href={ad.link_url} target="_blank" rel="noopener noreferrer">{ad.link_url}</a> : '-'}
                      </td>
                      <td>
                        {Number(ad.status) === 1 ? (
                          <span style={{ padding: '0.25rem 0.5rem', backgroundColor: '#e6f4ea', color: '#137333', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '700' }}>
                            ACTIVE
                          </span>
                        ) : (
                          <span style={{ padding: '0.25rem 0.5rem', backgroundColor: '#fce8e6', color: '#c5221f', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '700' }}>
                            PAUSED
                          </span>
                        )}
                      </td>
                      <td>
                        <div className={styles.actions}>
                          <button 
                            onClick={() => openEditModal(ad)} 
                            className={`${styles.actionBtn} ${styles.editBtn}`}
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            onClick={() => handleDelete(ad.id, ad.title)} 
                            className={`${styles.actionBtn} ${styles.deleteBtn}`}
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Dialog */}
      {isModalOpen && (
        <div className={formStyles.modalOverlay} onClick={() => setIsModalOpen(false)}>
          <div className={formStyles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={formStyles.modalHeader}>
              <h3 className={formStyles.modalTitle}>
                {editingAd ? 'Edit Advertisement' : 'Create New Advertisement'}
              </h3>
              <button className={formStyles.modalClose} onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className={formStyles.modalBody}>
                {/* Title */}
                <div className={formStyles.formGroup}>
                  <label className={formStyles.label}>Title / Client Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Ncell Festive Offer"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={formStyles.input}
                    disabled={submitting}
                  />
                </div>

                {/* Link URL */}
                <div className={formStyles.formGroup}>
                  <label className={formStyles.label}>Target Link URL</label>
                  <input
                    type="url"
                    placeholder="e.g. https://example.com"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    className={formStyles.input}
                    disabled={submitting}
                  />
                </div>

                {/* Position and Status Row */}
                <div className={formStyles.row}>
                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Placement Slot</label>
                    <select 
                      value={position} 
                      onChange={(e) => setPosition(e.target.value)}
                      className={formStyles.select}
                      disabled={submitting}
                    >
                      <option value="header">Header Banner</option>
                      <option value="sidebar">Sidebar Banner</option>
                      <option value="article">Article Banner</option>
                      <option value="footer">Footer Banner</option>
                    </select>
                  </div>

                  <div className={formStyles.formGroup} style={{ justifyContent: 'center' }}>
                    <label className={formStyles.checkboxGroup}>
                      <input
                        type="checkbox"
                        checked={status}
                        onChange={(e) => setStatus(e.target.checked)}
                        className={formStyles.checkbox}
                        disabled={submitting}
                      />
                      <span className={formStyles.label}>Activate Placement</span>
                    </label>
                  </div>
                </div>

                {/* Banner File Selector */}
                <div className={formStyles.formGroup}>
                  <label className={formStyles.label}>
                    Banner Image or Video File {editingAd && '(Leave empty to keep current)'}
                  </label>
                  <input
                    type="file"
                    accept="image/*,video/mp4,video/webm,video/ogg,video/quicktime"
                    onChange={handleFileChange}
                    className={formStyles.input}
                    disabled={submitting}
                  />
                  <small style={{ color: 'var(--text-muted)' }}>Supported formats: JPG, PNG, WEBP, GIF (max 5MB) or MP4, WEBM, OGG, MOV video (max 50MB).</small>
                </div>
              </div>

              <div className={formStyles.modalFooter}>
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className={`${formStyles.btn} ${formStyles.btnSecondary}`}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className={`${formStyles.btn} ${formStyles.btnPrimary}`}
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : 'Save Placement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Advertisement"
        message={deleteTarget ? `Are you sure you want to delete advertisement "${deleteTarget.title}"?` : ''}
        confirmLabel="Delete Ad"
        loading={deleting}
        onConfirm={confirmDeleteAd}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
