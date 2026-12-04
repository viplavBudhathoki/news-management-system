import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { baseUrl } from '../constants';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import styles from '../styles/Admin.module.css';
import formStyles from '../styles/Forms.module.css';

export default function AdminCategories() {
  const { token } = useAuth();
  const toast = useToast();
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  
  // Form fields
  const [nameEn, setNameEn] = useState('');
  const [nameNe, setNameNe] = useState('');
  const [slug, setSlug] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${baseUrl}/api/categories`);
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Auto-generate slug from English name
  const handleNameEnChange = (e) => {
    const value = e.target.value;
    setNameEn(value);
    
    // Simple slugifier
    const generatedSlug = value
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // remove special characters
      .replace(/\s+/g, '-')         // replace spaces with hyphens
      .replace(/-+/g, '-');         // remove duplicate hyphens
    setSlug(generatedSlug);
  };

  const openAddModal = () => {
    setEditingCategory(null);
    setNameEn('');
    setNameNe('');
    setSlug('');
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setNameEn(cat.name_en);
    setNameNe(cat.name_ne);
    setSlug(cat.slug);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nameEn.trim() || !nameNe.trim() || !slug.trim()) {
      toast.error('Please fill in all fields.');
      return;
    }

    if (
      editingCategory &&
      nameEn.trim() === (editingCategory.name_en || '').trim() &&
      nameNe.trim() === (editingCategory.name_ne || '').trim() &&
      slug.trim() === (editingCategory.slug || '').trim()
    ) {
      toast.info('No changes to save.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`${baseUrl}/api/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          id: editingCategory ? editingCategory.id : null,
          name_en: nameEn.trim(),
          name_ne: nameNe.trim(),
          slug: slug.trim()
        })
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Category saved successfully.');
        fetchCategories();
        setIsModalOpen(false);
      } else {
        toast.error(data.error || 'Failed to save category.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to submit form.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id, name) => {
    setDeleteTarget({ id, name });
  };

  const confirmDeleteCategory = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const res = await fetch(`${baseUrl}/api/categories/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Category deleted successfully.');
        setDeleteTarget(null);
        fetchCategories();
      } else {
        toast.error(data.error || 'Failed to delete category.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error deleting category.');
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
        <h1 className={styles.viewTitle}>Manage Categories</h1>
        <button onClick={openAddModal} className={`${formStyles.btn} ${formStyles.btnPrimary}`}>
          <Plus size={16} /> Add Category
        </button>
      </div>

      <div className={styles.cardContainer}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Category Name (English)</th>
                <th>Category Name (Nepali)</th>
                <th>Slug</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No categories created yet. Click "Add Category" to get started.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.id}>
                    <td style={{ fontWeight: '600' }}>{cat.name_en}</td>
                    <td>{cat.name_ne}</td>
                    <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{cat.slug}</td>
                    <td>
                      <div className={styles.actions}>
                        <button 
                          onClick={() => openEditModal(cat)} 
                          className={`${styles.actionBtn} ${styles.editBtn}`}
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => handleDelete(cat.id, cat.name_en)} 
                          className={`${styles.actionBtn} ${styles.deleteBtn}`}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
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
                {editingCategory ? 'Edit Category' : 'Create New Category'}
              </h3>
              <button className={formStyles.modalClose} onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className={formStyles.modalBody}>
                {/* English Name */}
                <div className={formStyles.formGroup}>
                  <label className={formStyles.label}>Category Name (English)</label>
                  <input
                    type="text"
                    placeholder="e.g. Politics"
                    value={nameEn}
                    onChange={handleNameEnChange}
                    className={formStyles.input}
                    disabled={submitting}
                  />
                </div>

                {/* Nepali Name */}
                <div className={formStyles.formGroup}>
                  <label className={formStyles.label}>Category Name (Nepali)</label>
                  <input
                    type="text"
                    placeholder="e.g. राजनीति"
                    value={nameNe}
                    onChange={(e) => setNameNe(e.target.value)}
                    className={formStyles.input}
                    disabled={submitting}
                  />
                </div>

                {/* Slug */}
                <div className={formStyles.formGroup}>
                  <label className={formStyles.label}>Slug</label>
                  <input
                    type="text"
                    placeholder="e.g. politics"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                    className={formStyles.input}
                    disabled={submitting}
                  />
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
                  {submitting ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Category"
        message={deleteTarget ? `Are you sure you want to delete category "${deleteTarget.name}"? This action cannot be undone.` : ''}
        confirmLabel="Delete Category"
        loading={deleting}
        onConfirm={confirmDeleteCategory}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
