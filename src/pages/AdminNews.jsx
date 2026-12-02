import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { baseUrl } from '../constants';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Eye, 
  X, 
  Search,
  Filter
} from 'lucide-react';
import { sanitizeHtml } from '../utils/sanitize';
import ConfirmModal from '../components/ConfirmModal';
import styles from '../styles/Admin.module.css';
import formStyles from '../styles/Forms.module.css';

export default function AdminNews() {
  const { token } = useAuth();
  const toast = useToast();

  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [previewArticle, setPreviewArticle] = useState(null);
  const [previewLang, setPreviewLang] = useState('en');

  // Form fields
  const [categoryId, setCategoryId] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [titleNe, setTitleNe] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [summaryNe, setSummaryNe] = useState('');
  const [contentEn, setContentEn] = useState('');
  const [contentNe, setContentNe] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBreaking, setIsBreaking] = useState(false);
  const [published, setPublished] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');

  // Feedbacks
  const [submitting, setSubmitting] = useState(false);

  const fetchArticles = useCallback(async () => {
    try {
      const res = await fetch(`${baseUrl}/api/news`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setArticles(data);
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch(`${baseUrl}/api/categories`);
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    const loadAll = async () => {
      await Promise.all([fetchArticles(), fetchCategories()]);
      setLoading(false);
    };
    loadAll();
  }, [fetchArticles, fetchCategories]);

  const openAddModal = () => {
    setEditingArticle(null);
    setCategoryId(categories[0]?.id || '');
    setTitleEn('');
    setTitleNe('');
    setSummaryEn('');
    setSummaryNe('');
    setContentEn('');
    setContentNe('');
    setIsFeatured(false);
    setIsBreaking(false);
    setPublished(true);
    setImageFile(null);
    setImagePreviewUrl('');
    setIsFormModalOpen(true);
  };

  const openEditModal = (art) => {
    setEditingArticle(art);
    setCategoryId(art.category_id);
    setTitleEn(art.title_en);
    setTitleNe(art.title_ne);
    setSummaryEn(art.summary_en || '');
    setSummaryNe(art.summary_ne || '');
    setContentEn(art.content_en || '');
    setContentNe(art.content_ne || '');
    setIsFeatured(Number(art.is_featured) === 1);
    setIsBreaking(Number(art.is_breaking) === 1);
    setPublished(Number(art.published) === 1);
    setImageFile(null);
    setImagePreviewUrl(
      art.featured_image
        ? (art.featured_image.startsWith('http') ? art.featured_image : `${baseUrl}/${art.featured_image.replace(/^\//, '')}`)
        : ''
    );
    setIsFormModalOpen(true);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!titleEn.trim() || !titleNe.trim() || !contentEn.trim() || !contentNe.trim()) {
      toast.error('Title and Content fields in both English and Nepali are required.');
      return;
    }

    if (!categoryId) {
      toast.error('Please select a valid news category.');
      return;
    }

    if (editingArticle) {
      const unchanged =
        String(categoryId) === String(editingArticle.category_id) &&
        titleEn.trim() === (editingArticle.title_en || '').trim() &&
        titleNe.trim() === (editingArticle.title_ne || '').trim() &&
        summaryEn.trim() === (editingArticle.summary_en || '').trim() &&
        summaryNe.trim() === (editingArticle.summary_ne || '').trim() &&
        contentEn.trim() === (editingArticle.content_en || '').trim() &&
        contentNe.trim() === (editingArticle.content_ne || '').trim() &&
        isFeatured === (Number(editingArticle.is_featured) === 1) &&
        isBreaking === (Number(editingArticle.is_breaking) === 1) &&
        published === (Number(editingArticle.published) === 1) &&
        !imageFile;

      if (unchanged) {
        toast.info('No changes to save.');
        return;
      }
    }

    setSubmitting(true);

    const formData = new FormData();
    if (editingArticle) {
      formData.append('id', editingArticle.id);
    }
    formData.append('category_id', categoryId);
    formData.append('title_en', titleEn.trim());
    formData.append('title_ne', titleNe.trim());
    formData.append('summary_en', summaryEn.trim());
    formData.append('summary_ne', summaryNe.trim());
    formData.append('content_en', contentEn.trim());
    formData.append('content_ne', contentNe.trim());
    formData.append('is_featured', isFeatured ? '1' : '0');
    formData.append('is_breaking', isBreaking ? '1' : '0');
    formData.append('published', published ? '1' : '0');

    if (imageFile) {
      formData.append('featured_image', imageFile);
    }

    try {
      const res = await fetch(`${baseUrl}/api/news`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'News saved successfully.');
        fetchArticles();
        setIsFormModalOpen(false);
      } else {
        toast.error(data.error || 'Failed to save news article.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to submit article due to network issues.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id, title) => {
    setDeleteTarget({ id, title });
  };

  const confirmDeleteArticle = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const res = await fetch(`${baseUrl}/api/news/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Article deleted successfully.');
        setDeleteTarget(null);
        fetchArticles();
      } else {
        toast.error(data.error || 'Failed to delete article.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error deleting article.');
    } finally {
      setDeleting(false);
    }
  };

  const openPreview = (art) => {
    setPreviewArticle(art);
    setPreviewLang('en');
    setIsPreviewModalOpen(true);
  };

  // Filtered list
  const filteredArticles = articles.filter(art => {
    const matchesSearch = art.title_en.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          art.title_ne.includes(searchTerm);
    const matchesCategory = selectedCategory === '' || Number(art.category_id) === Number(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return <div className="shimmer-loading" style={{ height: '350px', borderRadius: '12px' }}></div>;
  }

  return (
    <div>
      <div className={styles.viewHeader}>
        <h1 className={styles.viewTitle}>Manage Articles</h1>
        <button onClick={openAddModal} className={`${formStyles.btn} ${formStyles.btnPrimary}`}>
          <Plus size={16} /> Write Article
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        display: 'flex',
        gap: '1rem',
        marginBottom: '1.5rem',
        backgroundColor: '#ffffff',
        padding: '1rem',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-color)',
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        {/* Search */}
        <div style={{ position: 'relative', flexGrow: 1, minWidth: '200px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search news by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={formStyles.input}
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>

        {/* Category Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '200px' }}>
          <Filter size={18} style={{ color: 'var(--text-muted)' }} />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className={formStyles.select}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name_en} / {cat.name_ne}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Articles Table */}
      <div className={styles.cardContainer}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Cover</th>
                <th>Title (English)</th>
                <th>Category</th>
                <th>Featured</th>
                <th>Breaking</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredArticles.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No news articles matched the filters.
                  </td>
                </tr>
              ) : (
                filteredArticles.map((art) => {
                  const coverUrl = art.featured_image 
                    ? (art.featured_image.startsWith('http') ? art.featured_image : `${baseUrl}/${art.featured_image.replace(/^\//, '')}`) 
                    : 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=150&q=80';
                  return (
                    <tr key={art.id}>
                      <td>
                        <img 
                          src={coverUrl} 
                          alt="Cover" 
                          style={{ width: '60px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} 
                        />
                      </td>
                      <td style={{ fontWeight: '600', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {art.title_en}
                      </td>
                      <td>
                        <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.4rem', backgroundColor: '#f1f5f9', borderRadius: '4px', fontWeight: '600' }}>
                          {art.category_name_en}
                        </span>
                      </td>
                      <td>
                        <span style={{ color: Number(art.is_featured) === 1 ? '#10b981' : 'var(--text-muted)', fontWeight: '600' }}>
                          {Number(art.is_featured) === 1 ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td>
                        <span style={{ color: Number(art.is_breaking) === 1 ? '#ef4444' : 'var(--text-muted)', fontWeight: '600' }}>
                          {Number(art.is_breaking) === 1 ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td>
                        {Number(art.published) === 1 ? (
                          <span style={{ padding: '0.2rem 0.5rem', backgroundColor: '#e6f4ea', color: '#137333', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700' }}>
                            PUBLISHED
                          </span>
                        ) : (
                          <span style={{ padding: '0.2rem 0.5rem', backgroundColor: '#f1f3f4', color: '#5f6368', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700' }}>
                            HIDDEN
                          </span>
                        )}
                      </td>
                      <td>
                        <div className={styles.actions}>
                          <button 
                            onClick={() => openPreview(art)}
                            className={`${styles.actionBtn} ${styles.previewBtn}`}
                            title="Preview Article"
                          >
                            <Eye size={14} />
                          </button>
                          <button 
                            onClick={() => openEditModal(art)} 
                            className={`${styles.actionBtn} ${styles.editBtn}`}
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            onClick={() => handleDelete(art.id, art.title_en)} 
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

      {/* Editor Modal */}
      {isFormModalOpen && (
        <div className={formStyles.modalOverlay} onClick={() => setIsFormModalOpen(false)}>
          <div className={`${formStyles.modal} ${formStyles.modalLarge}`} onClick={(e) => e.stopPropagation()}>
            <div className={formStyles.modalHeader}>
              <h3 className={formStyles.modalTitle}>
                {editingArticle ? 'Edit News Article' : 'Write New Article'}
              </h3>
              <button className={formStyles.modalClose} onClick={() => setIsFormModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className={formStyles.modalBody}>
                {/* Categories selection & File cover */}
                <div className={formStyles.row}>
                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Category</label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className={formStyles.select}
                      disabled={submitting}
                    >
                      <option value="">Select a Category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name_en} / {cat.name_ne}</option>
                      ))}
                    </select>
                  </div>

                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Featured Cover Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className={formStyles.input}
                      disabled={submitting}
                    />
                    {imagePreviewUrl && (
                      <div style={{ marginTop: '0.5rem' }}>
                        <img src={imagePreviewUrl} alt="Cover Preview" style={{ height: '60px', borderRadius: '4px', objectFit: 'cover' }} />
                      </div>
                    )}
                  </div>
                </div>

                {/* English & Nepali Titles */}
                <div className={formStyles.row}>
                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Title (English)</label>
                    <input
                      type="text"
                      placeholder="Enter English Title"
                      value={titleEn}
                      onChange={(e) => setTitleEn(e.target.value)}
                      className={formStyles.input}
                      disabled={submitting}
                    />
                  </div>
                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Title (Nepali)</label>
                    <input
                      type="text"
                      placeholder="Enter Nepali Title"
                      value={titleNe}
                      onChange={(e) => setTitleNe(e.target.value)}
                      className={formStyles.input}
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* English & Nepali Summaries */}
                <div className={formStyles.row}>
                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Summary / Sub-heading (English)</label>
                    <textarea
                      placeholder="Brief summary sentence..."
                      value={summaryEn}
                      onChange={(e) => setSummaryEn(e.target.value)}
                      className={formStyles.textarea}
                      style={{ minHeight: '60px' }}
                      disabled={submitting}
                    />
                  </div>
                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Summary / Sub-heading (Nepali)</label>
                    <textarea
                      placeholder="छोटो संक्षेप..."
                      value={summaryNe}
                      onChange={(e) => setSummaryNe(e.target.value)}
                      className={formStyles.textarea}
                      style={{ minHeight: '60px' }}
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* English & Nepali Full Content */}
                <div className={formStyles.row}>
                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Full Article Body (English)</label>
                    <textarea
                      placeholder="Write article here..."
                      value={contentEn}
                      onChange={(e) => setContentEn(e.target.value)}
                      className={formStyles.textarea}
                      style={{ minHeight: '200px' }}
                      disabled={submitting}
                    />
                  </div>
                  <div className={formStyles.formGroup}>
                    <label className={formStyles.label}>Full Article Body (Nepali)</label>
                    <textarea
                      placeholder="समाचारको मुख्य विषयवस्तु यहाँ लेख्नुहोस्..."
                      value={contentNe}
                      onChange={(e) => setContentNe(e.target.value)}
                      className={formStyles.textarea}
                      style={{ minHeight: '200px' }}
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Flag options checklist */}
                <div style={{
                  display: 'flex',
                  gap: '2rem',
                  marginTop: '1rem',
                  padding: '1rem',
                  backgroundColor: '#f8fafc',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)'
                }}>
                  <label className={formStyles.checkboxGroup} style={{ marginBottom: 0 }}>
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className={formStyles.checkbox}
                      disabled={submitting}
                    />
                    <span>Is Featured News</span>
                  </label>

                  <label className={formStyles.checkboxGroup} style={{ marginBottom: 0 }}>
                    <input
                      type="checkbox"
                      checked={isBreaking}
                      onChange={(e) => setIsBreaking(e.target.checked)}
                      className={formStyles.checkbox}
                      disabled={submitting}
                    />
                    <span>Is Breaking News</span>
                  </label>

                  <label className={formStyles.checkboxGroup} style={{ marginBottom: 0 }}>
                    <input
                      type="checkbox"
                      checked={published}
                      onChange={(e) => setPublished(e.target.checked)}
                      className={formStyles.checkbox}
                      disabled={submitting}
                    />
                    <span>Publish Immediately</span>
                  </label>
                </div>

              </div>

              <div className={formStyles.modalFooter}>
                <button 
                  type="button" 
                  onClick={() => setIsFormModalOpen(false)} 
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
                  {submitting ? 'Saving...' : 'Save Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Preview Modal */}
      {isPreviewModalOpen && previewArticle && (
        <div className={formStyles.modalOverlay} onClick={() => setIsPreviewModalOpen(false)}>
          <div className={`${formStyles.modal} ${formStyles.modalLarge}`} onClick={(e) => e.stopPropagation()} style={{ backgroundColor: '#f8fafc' }}>
            <div className={formStyles.modalHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <h3 className={formStyles.modalTitle}>Bilingual News Live Preview</h3>
                <div style={{ display: 'inline-flex', backgroundColor: '#e2e8f0', borderRadius: '4px', padding: '0.2rem' }}>
                  <button 
                    onClick={() => setPreviewLang('en')} 
                    style={{
                      padding: '0.2rem 0.6rem',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      fontWeight: '700',
                      backgroundColor: previewLang === 'en' ? 'white' : 'transparent',
                      color: previewLang === 'en' ? 'var(--primary)' : '#475569',
                      cursor: 'pointer'
                    }}
                  >
                    English
                  </button>
                  <button 
                    onClick={() => setPreviewLang('ne')} 
                    style={{
                      padding: '0.2rem 0.6rem',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      fontWeight: '700',
                      backgroundColor: previewLang === 'ne' ? 'white' : 'transparent',
                      color: previewLang === 'ne' ? 'var(--primary)' : '#475569',
                      cursor: 'pointer'
                    }}
                  >
                    नेपाली
                  </button>
                </div>
              </div>
              <button className={formStyles.modalClose} onClick={() => setIsPreviewModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className={formStyles.modalBody} style={{ backgroundColor: '#ffffff', padding: '2rem' }}>
              {/* Category */}
              <div style={{ color: 'var(--primary)', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                {previewLang === 'en' ? previewArticle.category_name_en : previewArticle.category_name_ne}
              </div>

              {/* Title */}
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: '800', lineHeight: '1.3', color: 'var(--text-main)', marginBottom: '1rem' }}>
                {previewLang === 'en' ? previewArticle.title_en : previewArticle.title_ne}
              </h1>

              {/* Date metadata mockup */}
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                Published on: {new Date(previewArticle.published_at).toLocaleDateString()} &bull; Mockup View
              </div>

              {/* Featured Cover */}
              {previewArticle.featured_image && (
                <div style={{ width: '100%', borderRadius: '8px', overflow: 'hidden', marginBottom: '1.5rem' }}>
                  <img 
                    src={previewArticle.featured_image.startsWith('http') ? previewArticle.featured_image : `${baseUrl}/${previewArticle.featured_image.replace(/^\//, '')}`} 
                    alt="Cover preview" 
                    style={{ width: '100%', maxHeight: '350px', objectFit: 'cover' }} 
                  />
                </div>
              )}

              {/* Content body split */}
              <div
                style={{ fontSize: '1.05rem', lineHeight: '1.7', color: 'var(--text-main)' }}
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(previewLang === 'en' ? previewArticle.content_en : previewArticle.content_ne)
                }}
              />
            </div>

            <div className={formStyles.modalFooter}>
              <button 
                type="button" 
                onClick={() => setIsPreviewModalOpen(false)} 
                className={`${formStyles.btn} ${formStyles.btnSecondary}`}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Article"
        message={deleteTarget ? `Are you sure you want to delete article "${deleteTarget.title}"?` : ''}
        confirmLabel="Delete Article"
        loading={deleting}
        onConfirm={confirmDeleteArticle}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
