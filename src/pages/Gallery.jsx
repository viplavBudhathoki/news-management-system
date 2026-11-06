import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { baseUrl } from '../constants';
import { X, ChevronLeft, ChevronRight, Images } from 'lucide-react';
import Pagination from '../components/Pagination';
import styles from '../styles/Gallery.module.css';

const ITEMS_PER_PAGE = 9;

export default function Gallery() {
  const { t } = useLanguage();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [activeItem, setActiveItem] = useState(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const toAbsoluteUrl = (url) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `${baseUrl}/${url.replace(/^\//, '')}`;
  };

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/api/gallery?page=${page}&limit=${ITEMS_PER_PAGE}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data.items)) {
          setItems(data.items);
          setTotalPages(data.total_pages || 1);
        } else if (Array.isArray(data)) {
          setItems(data);
          setTotalPages(1);
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error(t('Failed to load gallery albums.', 'ग्यालरी लोड गर्न सकिएन।'));
      })
      .finally(() => setLoading(false));
  }, [page, toast, t]);

  const openAlbum = (item) => {
    setActiveItem(item);
    setActivePhotoIndex(0);
  };

  const getAlbumPhotos = (item) => {
    if (!item) return [];
    if (Array.isArray(item.photos) && item.photos.length > 0) {
      return item.photos.map((p) => p.image_url);
    }
    return item.image_url ? [item.image_url] : [];
  };

  const activePhotos = getAlbumPhotos(activeItem);

  const goPrevPhoto = (e) => {
    if (e) e.stopPropagation();
    if (activePhotos.length <= 1) return;
    setActivePhotoIndex((prev) => (prev === 0 ? activePhotos.length - 1 : prev - 1));
  };

  const goNextPhoto = (e) => {
    if (e) e.stopPropagation();
    if (activePhotos.length <= 1) return;
    setActivePhotoIndex((prev) => (prev === activePhotos.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (!activeItem) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActiveItem(null);
      if (e.key === 'ArrowLeft' && activePhotos.length > 1) {
        setActivePhotoIndex((prev) => (prev === 0 ? activePhotos.length - 1 : prev - 1));
      }
      if (e.key === 'ArrowRight' && activePhotos.length > 1) {
        setActivePhotoIndex((prev) => (prev === activePhotos.length - 1 ? 0 : prev + 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeItem, activePhotos.length]);

  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '2rem 1.25rem' }}>
        <div className="shimmer-loading" style={{ width: '200px', height: '35px', borderRadius: '4px', marginBottom: '2rem' }}></div>
        <div className={styles.grid}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="shimmer-loading" style={{ height: '240px', borderRadius: '12px' }}></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <h2 className={styles.title}>{t('Photo Gallery', 'फोटो ग्यालरी')}</h2>

      {items.length === 0 ? (
        <div style={{
          padding: '4rem 2rem',
          textAlign: 'center',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--text-muted)'
        }}>
          <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>
            {t('No photos found in the gallery.', 'ग्यालरीमा कुनै फोटोहरू फेला परेन।')}
          </p>
        </div>
      ) : (
        <>
          <div className={styles.grid}>
            {items.map((item) => {
              const imageUrl = toAbsoluteUrl(item.image_url);
              const title = t(item.title_en, item.title_ne);
              const description = t(item.alt_text_en, item.alt_text_ne);
              const photoCount = getAlbumPhotos(item).length;

              return (
                <div key={item.id} className={styles.galleryItem} onClick={() => openAlbum(item)}>
                  <img src={imageUrl} alt={description || title} className={styles.image} loading="lazy" />
                  <span className={styles.photoCountBadge}>
                    <Images size={13} />
                    {photoCount} {photoCount === 1 ? t('Photo', 'फोटो') : t('Photos', 'फोटोहरू')}
                  </span>
                  <div className={styles.overlay}>
                    <div className={styles.itemTitle}>{title}</div>
                    {description && <div className={styles.itemDesc}>{description}</div>}
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            prevLabel={t('Prev', 'अघिल्लो')}
            nextLabel={t('Next', 'अर्को')}
          />
        </>
      )}

      {/* Multi-Photo Topic Album Lightbox */}
      {activeItem && activePhotos.length > 0 && (
        <div className={styles.lightbox} onClick={() => setActiveItem(null)}>
          <button className={styles.closeBtn} onClick={() => setActiveItem(null)} aria-label="Close Lightbox">
            <X size={22} />
          </button>

          <div className={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.lightboxStage}>
              {activePhotos.length > 1 && (
                <button className={`${styles.navArrow} ${styles.navPrev}`} onClick={goPrevPhoto} aria-label="Previous photo">
                  <ChevronLeft size={24} />
                </button>
              )}

              <img
                src={toAbsoluteUrl(activePhotos[activePhotoIndex] || activePhotos[0])}
                alt={t(activeItem.title_en, activeItem.title_ne)}
                className={styles.lightboxImage}
              />

              {activePhotos.length > 1 && (
                <button className={`${styles.navArrow} ${styles.navNext}`} onClick={goNextPhoto} aria-label="Next photo">
                  <ChevronRight size={24} />
                </button>
              )}
            </div>

            <div className={styles.lightboxDetails}>
              <h3 className={styles.lightboxTitle}>
                {t(activeItem.title_en, activeItem.title_ne)}
                {activePhotos.length > 1 && (
                  <span className={styles.lightboxCounter}>
                    {' '}({activePhotoIndex + 1} / {activePhotos.length})
                  </span>
                )}
              </h3>
              {(activeItem.alt_text_en || activeItem.alt_text_ne) && (
                <p className={styles.lightboxAlt}>{t(activeItem.alt_text_en, activeItem.alt_text_ne)}</p>
              )}
            </div>

            {activePhotos.length > 1 && (
              <div className={styles.thumbStrip}>
                {activePhotos.map((photoUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`${styles.thumbBtn} ${idx === activePhotoIndex ? styles.thumbBtnActive : ''}`}
                  >
                    <img src={toAbsoluteUrl(photoUrl)} alt={`Thumbnail ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
