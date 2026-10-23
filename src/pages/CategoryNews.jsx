import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { baseUrl } from '../constants';
import { formatNewsDate } from '../utils/dateFormat';
import NewsCard from '../components/NewsCard';
import AdBanner from '../components/AdBanner';
import styles from '../styles/Home.module.css'; // Reuse grid and sidebar layout

export default function CategoryNews() {
  const { slug } = useParams();
  const { lang, t } = useLanguage();
  const toast = useToast();
  
  const [categoryName, setCategoryName] = useState({ en: '', ne: '' });
  const [articles, setArticles] = useState([]);
  const [latestNews, setLatestNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch category name by querying all categories
        const catRes = await fetch(`${baseUrl}/api/categories`);
        if (catRes.ok) {
          const categories = await catRes.json();
          const activeCat = categories.find(c => c.slug === slug);
          if (activeCat) {
            setCategoryName({ en: activeCat.name_en, ne: activeCat.name_ne });
          } else {
            setCategoryName({ en: slug, ne: slug });
          }
        }

        // Fetch news for this category
        const newsRes = await fetch(`${baseUrl}/api/news?category=${slug}`);
        if (newsRes.ok) {
          const data = await newsRes.json();
          setArticles(data);
        }

        // Fetch latest news for sidebar
        const latestRes = await fetch(`${baseUrl}/api/news?limit=5`);
        if (latestRes.ok) {
          const data = await latestRes.json();
          setLatestNews(data);
        }
      } catch (err) {
        console.error('Error fetching category news:', err);
        toast.error(t('Failed to load category news.', 'श्रेणी समाचार लोड गर्न सकिएन।'));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug, toast, t]);

  const formatShortDate = (dateStr) => formatNewsDate(dateStr, lang, 'short');

  if (loading) {
    return (
      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        <div className="shimmer-loading" style={{ width: '200px', height: '35px', borderRadius: '4px', marginBottom: '2rem' }}></div>
        <div className={styles.mainGrid}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="shimmer-loading" style={{ height: '300px', borderRadius: '12px' }}></div>
            ))}
          </div>
          <div className="shimmer-loading" style={{ height: '400px', borderRadius: '12px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`container ${styles.homeContainer}`}>
      <div className={styles.mainGrid}>
        {/* News Column */}
        <div>
          <h2 className={styles.featuredSectionTitle} style={{ marginBottom: '2rem' }}>
            {t(categoryName.en, categoryName.ne)}
          </h2>

          {articles.length === 0 ? (
            <div style={{
              padding: '4rem 2rem',
              textAlign: 'center',
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-muted)'
            }}>
              <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>
                {t('No news articles found in this category.', 'यस श्रेणीमा कुनै समाचार फेला परेन।')}
              </p>
            </div>
          ) : (
            <div className={styles.categoryGrid}>
              {articles.map((art) => (
                <NewsCard key={art.id} article={art} />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <AdBanner position="sidebar" />

          <div className={styles.widget}>
            <h3 className={styles.widgetTitle}>{t('Latest News', 'हालैका समाचार')}</h3>
            <div className={styles.latestList}>
              {latestNews.map((art) => (
                <Link key={art.id} to={`/news/${art.id}`} className={styles.latestItem}>
                  <img 
                    src={art.featured_image ? (art.featured_image.startsWith('http') ? art.featured_image : `${baseUrl}/${art.featured_image.replace(/^\//, '')}`) : 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=150&q=80'} 
                    alt={t(art.title_en, art.title_ne)} 
                    className={styles.latestThumb} 
                  />
                  <div className={styles.latestInfo}>
                    <h4 className={styles.latestTitle}>{t(art.title_en, art.title_ne)}</h4>
                    <span className={styles.latestDate}>{formatShortDate(art.published_at)}</span>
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
