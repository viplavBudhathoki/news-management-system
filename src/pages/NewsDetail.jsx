import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { baseUrl } from '../constants';
import { Calendar, Share2, ArrowLeft } from 'lucide-react';
import AdBanner from '../components/AdBanner';
import { sanitizeHtml } from '../utils/sanitize';
import { formatNewsDate } from '../utils/dateFormat';
import styles from '../styles/NewsDetail.module.css';
import homeStyles from '../styles/Home.module.css';

export default function NewsDetail() {
  const { id } = useParams();
  const { lang, t } = useLanguage();
  const toast = useToast();

  const [article, setArticle] = useState(null);
  const [latestNews, setLatestNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch single article
        const res = await fetch(`${baseUrl}/api/news/${id}`);
        if (res.ok) {
          const data = await res.json();
          setArticle(data);
        }

        // Fetch latest news for sidebar
        const latestRes = await fetch(`${baseUrl}/api/news?limit=5`);
        if (latestRes.ok) {
          const data = await latestRes.json();
          setLatestNews(data);
        }
      } catch (err) {
        console.error('Error fetching article detail:', err);
        toast.error(t('Failed to load article.', 'समाचार लोड गर्न सकिएन।'));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, toast, t]);

  const formattedDate = (dateStr) => formatNewsDate(dateStr, lang, 'full');

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success(t('Article link copied to clipboard!', 'समाचार लिंक प्रतिलिपि गरियो!'));
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        <div className={styles.detailGrid}>
          <div className="shimmer-loading" style={{ height: '500px', borderRadius: '16px' }}></div>
          <div className="shimmer-loading" style={{ height: '400px', borderRadius: '12px' }}></div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>
          {t('Article Not Found', 'समाचार फेला परेन')}
        </h2>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: '600' }}>
          <ArrowLeft size={16} /> {t('Back to Home', 'गृहपृष्ठमा फर्कनुहोस्')}
        </Link>
      </div>
    );
  }

  const categoryName = t(article.category_name_en, article.category_name_ne);
  const title = t(article.title_en, article.title_ne);
  const content = t(article.content_en, article.content_ne);
  const imageUrl = article.featured_image 
    ? (article.featured_image.startsWith('http') ? article.featured_image : `${baseUrl}/${article.featured_image.replace(/^\//, '')}`) 
    : 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80';

  return (
    <div className="container">
      <div className={styles.detailGrid}>
        {/* Main Content Column */}
        <article className={styles.articleWrapper}>
          {categoryName && (
            <Link to={`/category/${article.category_slug || ''}`} className={styles.category}>
              {categoryName}
            </Link>
          )}

          <h1 className={styles.title}>{title}</h1>

          {/* Meta & Share bar */}
          <div className={styles.metaRow}>
            <div className={styles.metaLeft}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Calendar size={16} />
                <span>{formattedDate(article.published_at)}</span>
              </div>
            </div>
            <button onClick={handleShare} className={styles.shareBtn} aria-label="Share">
              <Share2 size={16} />
              <span>{copied ? t('Copied!', 'प्रतिलिपि गरियो!') : t('Share Link', 'लिंक सेयर')}</span>
            </button>
          </div>

          {/* Cover Image */}
          <div className={styles.featuredImageWrapper}>
            <img src={imageUrl} alt={title} className={styles.featuredImage} />
          </div>

          {/* Article Middle Advertisement */}
          <AdBanner position="article" style={{ margin: '2rem 0' }} />

          {/* Body Content */}
          <div 
            className={styles.content}
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
          />
        </article>

        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <AdBanner position="sidebar" />

          {/* Latest News */}
          <div className={homeStyles.widget}>
            <h3 className={homeStyles.widgetTitle}>{t('Latest News', 'हालैका समाचार')}</h3>
            <div className={homeStyles.latestList}>
              {latestNews.map((art) => (
                <Link key={art.id} to={`/news/${art.id}`} className={homeStyles.latestItem}>
                  <img 
                    src={art.featured_image ? (art.featured_image.startsWith('http') ? art.featured_image : `${baseUrl}/${art.featured_image.replace(/^\//, '')}`) : 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=150&q=80'} 
                    alt={t(art.title_en, art.title_ne)} 
                    className={homeStyles.latestThumb} 
                  />
                  <div className={homeStyles.latestInfo}>
                    <h4 className={homeStyles.latestTitle}>{t(art.title_en, art.title_ne)}</h4>
                    <span className={homeStyles.latestDate}>
                      {formatNewsDate(art.published_at, lang, 'short')}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
