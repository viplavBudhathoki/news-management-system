import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRight } from 'lucide-react';
import { baseUrl } from '../constants';
import { formatNewsDate } from '../utils/dateFormat';
import styles from '../styles/NewsCard.module.css';

export default function NewsCard({ article }) {
  const { lang, t } = useLanguage();
  const [imgError, setImgError] = useState(false);

  const formattedDate = () => formatNewsDate(article.published_at, lang, 'short');

  // Support absolute Unsplash URLs and uploaded relative URLs
  const categoryFallbacks = {
    politics: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=600&q=80',
    sports: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80',
    entertainment: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80',
    technology: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
    business: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80'
  };

  const getFallbackImage = (slug) => {
    return categoryFallbacks[slug] || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=600&q=80';
  };

  const fallbackUrl = getFallbackImage(article.category_slug);
  const imageUrl = article.featured_image 
    ? (article.featured_image.startsWith('http') ? article.featured_image : `${baseUrl}/${article.featured_image.replace(/^\//, '')}`)
    : fallbackUrl;

  const displayUrl = imgError || !imageUrl ? fallbackUrl : imageUrl;
  const categoryName = t(article.category_name_en, article.category_name_ne);

  return (
    <div className={styles.card}>
      <Link to={`/news/${article.id}`} className={styles.imageWrapper}>
        {categoryName && <span className={styles.categoryTag}>{categoryName}</span>}
        <img 
          src={displayUrl} 
          alt={t(article.title_en, article.title_ne)} 
          className={styles.image} 
          loading="lazy" 
          onError={() => setImgError(true)}
        />
      </Link>
      <div className={styles.content}>
        <span className={styles.date}>{formattedDate()}</span>
        <h3 className={styles.title}>
          <Link to={`/news/${article.id}`}>{t(article.title_en, article.title_ne)}</Link>
        </h3>
        <p className={styles.summary}>{t(article.summary_en, article.summary_ne)}</p>
        <Link to={`/news/${article.id}`} className={styles.readMore}>
          {t('Read Full Article', 'थप पढ्नुहोस्')} <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
