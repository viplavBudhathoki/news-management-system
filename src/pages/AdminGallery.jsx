import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { baseUrl } from '../constants';
import { Plus, Trash2, Edit2, X, Images } from 'lucide-react';
import Pagination from '../components/Pagination';
import ConfirmModal from '../components/ConfirmModal';
import styles from '../styles/Admin.module.css';
import formStyles from '../styles/Forms.module.css';

const ITEMS_PER_PAGE = 9;

export default function AdminGallery() {
  const { token } = useAuth();
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  // Form fields
  const [titleEn, setTitleEn] = useState('');
  const [titleNe, setTitleNe] = useState('');
  const [altTextEn, setAltTextEn] = useState('');
  const [altTextNe, setAltTextNe] = useState('');
  const [imageFiles, setImageFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [existingPhotos, setExistingPhotos] = useState([]);

  const [submitting, setSubmitting] = useState(false);

  const toAbsoluteUrl = (url) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `${baseUrl}/${url.replace(/^\//, '')}`;
  };

  const fetchGallery = useCallback(async (targetPage = page) => {
    try {
      const res = await fetch(`${baseUrl}/api/gallery?page=${targetPage}&limit=${ITEMS_PER_PAGE}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        setTotalPages(data.total_pages || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchGallery(page);
  }, [page, fetchGallery]);

  const clearSelectedPreviews = () => {
    previewUrls.forEach((u) => URL.revokeObjectURL(u));
    setPreviewUrls([]);
    setImageFiles([]);
  };

  const openAddModal = () => {
    clearSelectedPreviews();
    setEditingItem(null);
    setTitleEn('');
    setTitleNe('');
    setAltTextEn('');
    setAltTextNe('');
    setExistingPhotos([]);
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    clearSelectedPreviews();
    setEditingItem(item);
    setTitleEn(item.title_en || '');
    setTitleNe(item.title_ne || '');
    setAltTextEn(item.alt_text_en || '');
    setAltTextNe(item.alt_text_ne || '');
    setExistingPhotos(item.photos || []);
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    previewUrls.forEach((u) => URL.revokeObjectURL(u));
    setImageFiles(files);
    setPreviewUrls(files.map((f) => URL.createObjectURL(f)));
  };

  const handleDeleteSinglePhoto = (photoId) => {
    if (!editingItem || !photoId) return;
    setConfirmState({
      type: 'photo',
      photoId,
      title: 'Remove Photo',
      message: 'Remove this photo from the gallery topic?',
      confirmLabel: 'Remove Photo',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!titleEn.trim() && !titleNe.trim()) {
      toast.error('Please enter a topic title.');
      return;
    }

    if (!editingItem && imageFiles.length === 0) {
      toast.error('Please select at least one photo to upload.');
      return;
    }

    if (
      editingItem &&
      titleEn.trim() === (editingItem.title_en || '').trim() &&
      titleNe.trim() === (editingItem.title_ne || '').trim() &&
      altTextEn.trim() === (editingItem.alt_text_en || '').trim() &&
      altTextNe.trim() === (editingItem.alt_text_ne || '').trim() &&
      imageFiles.length === 0
    ) {
      toast.info('No changes to save.');
      return;
    }

    setSubmitting(true);

    const formData = new FormData();
    if (editingItem) {
      formData.append('id', editingItem.id);
    }
    formData.append('title_en', titleEn.trim());
    formData.append('title_ne', titleNe.trim());
    formData.append('alt_text_en', altTextEn.trim());
    formData.append('alt_text_ne', altTextNe.trim());

    imageFiles.forEach((file) => {
      formData.append('images', file);
    });

    try {
      const res = await fetch(`${baseUrl}/api/gallery`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Gallery topic saved successfully.');
        clearSelectedPreviews();
        fetchGallery(page);
        setIsModalOpen(false);
      } else {
        toast.error(data.error || 'Failed to save gallery topic.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to save gallery topic due to network failure.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id) => {
    setConfirmState({
      type: 'topic',
      topicId: id,
      title: 'Delete Gallery Topic',
      message: 'Are you sure you want to delete this gallery topic and all its photos?',
      confirmLabel: 'Delete Topic',
    });
  };

  const handleConfirmGalleryDelete = async () => {
    if (!confirmState) return;
    setConfirmLoading(true);

    try {
      if (confirmState.type === 'photo' && editingItem) {
        const res = await fetch(`${baseUrl}/api/gallery/${editingItem.id}/photos/${confirmState.photoId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          toast.success(data.message || 'Photo removed successfully.');
          setExistingPhotos((prev) => prev.filter((p) => p.id !== confirmState.photoId));
          setConfirmState(null);
          fetchGallery(page);
        } else {
          toast.error(data.error || 'Failed to remove photo.');
        }
      } else if (confirmState.type === 'topic') {
        const res = await fetch(`${baseUrl}/api/gallery/${confirmState.topicId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          toast.success(data.message || 'Gallery topic deleted successfully.');
          setConfirmState(null);
          if (items.length === 1 && page > 1) {
            setPage((p) => p - 1);
          } else {
            fetchGallery(page);
          }
        } else {
          toast.error(data.error || 'Failed to delete gallery topic.');
        }
      }
    } catch (err) {
      console.error(err);
      toast.error(confirmState.type === 'photo' ? 'Network error removing photo.' : 'Network error deleting gallery topic.');
    } finally {
      setConfirmLoading(false);
    }
  };

  if (loading) {
    return <div className="shimmer-loading" style={{ height: '350px', borderRadius: '12px' }}></div>;
  }

  return (
    <div>
      <div className={styles.viewHeader}>
        <h1 className={styles.viewTitle}>Photo Gallery</h1>
        <button onClick={openAddModal} className={`${formStyles.btn} ${formStyles.btnPrimary}`}>
          <Plus size={16} /> Add Gallery Topic
        </button>
      </div>

      {items.length === 0 ? (
        <div style={{
          padding: '4rem 2rem',
          textAlign: 'center',
          backgroundColor: '#ffffff',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--text-muted)'
        }}>
          No gallery topics yet. Click "Add Gallery Topic" to upload photos.
        </div>
      ) : (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '1.5rem'
          }}>
            {items.map((item) => {
              const imageUrl = toAbsoluteUrl(item.image_url);
              const photoCount = (item.photos && item.photos.length) || 1;
              return (
                <div key={item.id} style={{
                  position: 'relative',
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-md)',
                  border: '1px solid var(--border-light)',
                  backgroundColor: '#ffffff',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <div style={{ position: 'relative', aspectRatio: '4/3', overflow: 'hidden' }}>
                    <img
                      src={imageUrl}
                      alt={item.title_en || 'Gallery photo'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <span style={{
                      position: 'absolute',
                      top: '0.75rem',
                      right: '0.75rem',
                      backgroundColor: 'rgba(15, 23, 42, 0.78)',
                      color: '#ffffff',
                      padding: '0.25rem 0.65rem',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}>
                      <Images size={13} /> {photoCount} {photoCount === 1 ? 'Photo' : 'Photos'}
                    </span>
                  </div>

                  <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', flexGrow: 1 }}>
                    <div style={{ fontWeight: '700', fontSize: '0.98rem', color: 'var(--text-main)' }}>
                      {item.title_en || 'Untitled Topic'}
                    </div>
                    {item.alt_text_en && (
                      <div style={{
                        fontSize: '0.84rem',
                        color: 'var(--text-muted)',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {item.alt_text_en}
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.5rem' }}>
                      <button
                        onClick={() => openEditModal(item)}
                        className={`${styles.actionBtn} ${styles.editBtn}`}
                        title="Edit Topic & Photos"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className={`${styles.actionBtn} ${styles.deleteBtn}`}
                        title="Delete Topic"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      {/* Modal Dialog */}
      {isModalOpen && (
        <div className={formStyles.modalOverlay} onClick={() => setIsModalOpen(false)}>
          <div className={`${formStyles.modal} ${formStyles.modalLarge}`} onClick={(e) => e.stopPropagation()}>
            <div className={formStyles.modalHeader}>
              <h3 className={formStyles.modalTitle}>
                {editingItem ? 'Edit Gallery Topic & Photos' : 'Add Gallery Topic & Photos'}
              </h3>
              <button className={formStyles.modalClose} onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={formStyles.modalBody}>
                <div className={formStyles.row}>
                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Topic Title (English)</label>
                    <input
                      type="text"
                      placeholder="e.g. Annual Tech Innovation Summit"
                      value={titleEn}
                      onChange={(e) => setTitleEn(e.target.value)}
                      className={formStyles.input}
                      disabled={submitting}
                    />
                  </div>

                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Topic Title (Nepali)</label>
                    <input
                      type="text"
                      placeholder="e.g. वार्षिक प्रविधि शिखर सम्मेलन"
                      value={titleNe}
                      onChange={(e) => setTitleNe(e.target.value)}
                      className={formStyles.input}
                      disabled={submitting}
                    />
                  </div>
                </div>

                <div className={formStyles.row}>
                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Topic Description (English)</label>
                    <textarea
                      placeholder="Describe what these photos are about..."
                      value={altTextEn}
                      onChange={(e) => setAltTextEn(e.target.value)}
                      className={formStyles.textarea}
                      style={{ minHeight: '90px' }}
                      disabled={submitting}
                    />
                  </div>

                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Topic Description (Nepali)</label>
                    <textarea
                      placeholder="फोटोहरूको विवरण लेख्नुहोस्..."
                      value={altTextNe}
                      onChange={(e) => setAltTextNe(e.target.value)}
                      className={formStyles.textarea}
                      style={{ minHeight: '90px' }}
                      disabled={submitting}
                    />
                  </div>
                </div>

                {editingItem && existingPhotos.length > 0 && (
                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Current Photos ({existingPhotos.length})</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.75rem' }}>
                      {existingPhotos.map((p, idx) => (
                        <div key={p.id || idx} style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden', aspectRatio: '4/3', border: '1px solid var(--border-color)' }}>
                          <img src={toAbsoluteUrl(p.image_url)} alt="Gallery item" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          {p.id && existingPhotos.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteSinglePhoto(p.id)}
                              title="Remove photo"
                              style={{
                                position: 'absolute',
                                top: '4px',
                                right: '4px',
                                width: '22px',
                                height: '22px',
                                borderRadius: '50%',
                                backgroundColor: '#ef4444',
                                color: '#ffffff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                            >
                              <X size={12} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className={formStyles.formGroup}>
                  <label className={formStyles.label}>
                    {editingItem ? 'Add More Photos (Select 1 or many)' : 'Select Photos (You can choose multiple)'}
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    className={formStyles.input}
                    disabled={submitting}
                  />
                  <small style={{ color: 'var(--text-muted)' }}>
                    Hold Ctrl/Shift to select many photos at once. Max 5MB per photo (JPG, PNG, WEBP, GIF).
                  </small>

                  {previewUrls.length > 0 && (
                    <div style={{ marginTop: '0.75rem' }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--primary)', marginBottom: '0.5rem' }}>
                        {previewUrls.length} new {previewUrls.length === 1 ? 'photo' : 'photos'} selected
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '0.6rem' }}>
                        {previewUrls.map((url, idx) => (
                          <div key={idx} style={{ borderRadius: '8px', overflow: 'hidden', aspectRatio: '4/3', border: '1px solid var(--primary-border-light)' }}>
                            <img src={url} alt={`Preview ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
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
                  {submitting ? 'Uploading...' : editingItem ? 'Save Topic' : 'Upload Topic & Photos'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!confirmState}
        title={confirmState?.title || 'Confirm Delete'}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel || 'Delete'}
        loading={confirmLoading}
        onConfirm={handleConfirmGalleryDelete}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
