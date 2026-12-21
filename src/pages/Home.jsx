import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { baseUrl } from '../constants';
import { formatNewsDate } from '../utils/dateFormat';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import NewsCard from '../components/NewsCard';
import AdBanner from '../components/AdBanner';
import styles from '../styles/Home.module.css';

// Component to handle individual category blocks dynamically
function CategoryBlock({ category }) {
  const { t } = useLanguage();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${baseUrl}/api/news?category=${category.slug}&limit=3`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setArticles(data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [category.slug]);

  if (loading) {
    return (
      <div className={styles.categorySection} style={{ minHeight: '150px' }}>
        <div className={styles.categoryHeader}>
          <div className="shimmer-loading" style={{ width: '150px', height: '24px', borderRadius: '4px' }}></div>
        </div>
        <div className={styles.categoryGrid}>
          {[1, 2, 3].map(n => (
            <div key={n} className="shimmer-loading" style={{ height: '300px', borderRadius: '12px' }}></div>
          ))}
        </div>
      </div>
    );
  }

  if (articles.length === 0) return null;

  return (
    <section id={`category-${category.slug}`} data-section-slug={category.slug} className={styles.categorySection}>
      <div className={styles.categoryHeader}>
        <h2 className={styles.categoryTitle}>{t(category.name_en, category.name_ne)}</h2>
        <Link to={`/category/${category.slug}`} className={styles.viewAll}>
          {t('View All', 'सबै हेर्नुहोस्')} &rarr;
        </Link>
      </div>
      <div className={styles.categoryGrid}>
        {articles.map((art) => (
          <NewsCard key={art.id} article={art} />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const { lang, t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();
  
  const [breakingNews, setBreakingNews] = useState([]);
  const [featuredNews, setFeaturedNews] = useState([]);
  const [latestNews, setLatestNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isSliderPaused, setIsSliderPaused] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch breaking news
        const breakingRes = await fetch(`${baseUrl}/api/news?is_breaking=1`);
        if (breakingRes.ok) {
          const breakingData = await breakingRes.json();
          setBreakingNews(breakingData);
        }

        // Fetch featured news
        const featuredRes = await fetch(`${baseUrl}/api/news?is_featured=1&limit=6`);
        if (featuredRes.ok) {
          const featuredData = await featuredRes.json();
          setFeaturedNews(featuredData);
        }

        // Fetch latest news for widget
        const latestRes = await fetch(`${baseUrl}/api/news?limit=7`);
        if (latestRes.ok) {
          const latestData = await latestRes.json();
          setLatestNews(latestData);
        }

        // Fetch categories list
        const categoriesRes = await fetch(`${baseUrl}/api/categories`);
        if (categoriesRes.ok) {
          const categoriesData = await categoriesRes.json();
          setCategories(categoriesData);
        }
      } catch (err) {
        console.error('Error fetching homepage data:', err);
        toast.error(t('Failed to load news. Please make sure the server is running.', 'समाचार लोड गर्न सकिएन।'));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [toast, t]);

  // Auto-play featured stories slider every 3.2 seconds unless paused on hover
  useEffect(() => {
    if (featuredNews.length <= 1 || isSliderPaused) {
      return undefined;
    }
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % featuredNews.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [featuredNews.length, isSliderPaused]);

  // Format short date helper
  const formatShortDate = (dateStr) => formatNewsDate(dateStr, lang, 'short');

  const currentFeaturedIndex = featuredNews.length > 0 ? activeSlide % featuredNews.length : 0;
  const currentFeatured = featuredNews[currentFeaturedIndex];
  const secondaryFeatured = featuredNews.slice(1, 3);

  const handlePrevSlide = (e) => {
    e.stopPropagation();
    if (featuredNews.length <= 1) return;
    setActiveSlide((prev) => (prev - 1 + featuredNews.length) % featuredNews.length);
  };

  const handleNextSlide = (e) => {
    e.stopPropagation();
    if (featuredNews.length <= 1) return;
    setActiveSlide((prev) => (prev + 1) % featuredNews.length);
  };
  const totalBreakingChars = breakingNews.reduce(
    (sum, art) => sum + (t(art.title_en, art.title_ne) || '').length,
    0
  );
  const tickerDurationSeconds = Math.max(
    14,
    Math.round(10 + totalBreakingChars * 0.08 + breakingNews.length * 2)
  );

  if (loading) {
    return (
      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Ticker shimmer */}
        <div className="shimmer-loading" style={{ height: '40px', borderRadius: '8px', marginBottom: '2rem' }}></div>
        {/* Big Grid shimmer */}
        <div className={styles.mainGrid}>
          <div className="shimmer-loading" style={{ height: '450px', borderRadius: '16px' }}></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="shimmer-loading" style={{ height: '200px', borderRadius: '12px' }}></div>
            <div className="shimmer-loading" style={{ height: '200px', borderRadius: '12px' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`container ${styles.homeContainer}`}>
      {/* Breaking News Ticker */}
      {breakingNews.length > 0 && (
        <div className={styles.tickerWrapper}>
          <div className={styles.tickerBadge}>{t('Breaking News', 'ताजा समाचार')}</div>
          <div className={styles.tickerContent}>
            <div
              className={styles.tickerText}
              style={{ animationDuration: `${tickerDurationSeconds}s` }}
            >
              {breakingNews.map((art) => (
                <Link key={art.id} to={`/news/${art.id}`} className={styles.tickerItem}>
                  <span className={styles.tickerDot} aria-hidden="true">✦</span>
                  <span>{t(art.title_en, art.title_ne)}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Featured News & Sidebar */}
      <div data-section-slug="home" className={styles.mainGrid}>
        {/* Left Side: Featured articles */}
        <div className={styles.featuredArea}>
          <h2 className={styles.featuredSectionTitle}>{t('Featured Stories', 'मुख्य समाचार')}</h2>

          {!currentFeatured && (
            <div style={{
              padding: '3rem 2rem',
              textAlign: 'center',
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-md)',
              color: 'var(--text-muted)'
            }}>
              {t('No featured stories available right now.', 'अहिले कुनै मुख्य समाचार उपलब्ध छैन।')}
            </div>
          )}
          
          {currentFeatured && (
            <div
              className={styles.featuredBigCard}
              onClick={() => navigate(`/news/${currentFeatured.id}`)}
              onMouseEnter={() => setIsSliderPaused(true)}
              onMouseLeave={() => setIsSliderPaused(false)}
            >
              {featuredNews.map((art, idx) => {
                const isActive = idx === currentFeaturedIndex;
                const imgSrc = art.featured_image
                  ? (art.featured_image.startsWith('http') ? art.featured_image : `${baseUrl}/${art.featured_image.replace(/^\//, '')}`)
                  : 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80';
                return (
                  <img
                    key={art.id}
                    src={imgSrc}
                    alt={t(art.title_en, art.title_ne)}
                    className={`${styles.featuredSlideImg} ${isActive ? styles.featuredSlideImgActive : ''}`}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80';
                    }}
                  />
                );
              })}

              <div key={currentFeatured.id} className={styles.featuredOverlay}>
                {currentFeatured.category_name_en && (
                  <span className={styles.featuredCategory}>
                    {t(currentFeatured.category_name_en, currentFeatured.category_name_ne)}
                  </span>
                )}
                <h3 className={styles.featuredTitle}>{t(currentFeatured.title_en, currentFeatured.title_ne)}</h3>
                <div className={styles.featuredMeta}>
                  {formatShortDate(currentFeatured.published_at)}
                </div>
              </div>

              {featuredNews.length > 1 && (
                <>
                  <button
                    type="button"
                    className={`${styles.sliderArrow} ${styles.sliderArrowPrev}`}
                    onClick={handlePrevSlide}
                    aria-label="Previous featured story"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    className={`${styles.sliderArrow} ${styles.sliderArrowNext}`}
                    onClick={handleNextSlide}
                    aria-label="Next featured story"
                  >
                    <ChevronRight size={20} />
                  </button>

                  <div className={styles.sliderDots} onClick={(e) => e.stopPropagation()}>
                    {featuredNews.map((art, idx) => (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        aria-label={`Go to featured slide ${idx + 1}`}
                        className={`${styles.sliderDot} ${idx === currentFeaturedIndex ? styles.sliderDotActive : ''}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {secondaryFeatured.length > 0 && (
            <div className={styles.featuredSubGrid}>
              {secondaryFeatured.map((art) => (
                <NewsCard key={art.id} article={art} />
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Sidebar */}
        <aside className={styles.sidebar}>
          {/* Sidebar Advertisement */}
          <AdBanner position="sidebar" />

          {/* Latest News Widget */}
          <div className={styles.widget}>
            <h3 className={styles.widgetTitle}>{t('Latest News', 'हालैका समाचार')}</h3>
            <div className={styles.latestList}>
              {latestNews.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  {t('No recent news available.', 'कुनै हालैका समाचार उपलब्ध छैन।')}
                </p>
              ) : latestNews.map((art) => (
                <Link key={art.id} to={`/news/${art.id}`} className={styles.latestItem}>
                  <img 
                    src={art.featured_image ? (art.featured_image.startsWith('http') ? art.featured_image : `${baseUrl}/${art.featured_image.replace(/^\//, '')}`) : 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=150&q=80'} 
                    alt={t(art.title_en, art.title_ne)} 
                    className={styles.latestThumb} 
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=150&q=80';
                    }}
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

      {/* Middle banner advertisement space */}
      <AdBanner position="article" />

      {/* Dynamic Category Blocks */}
      <div className={styles.categoryBlocks}>
        {categories.map((cat) => (
          <CategoryBlock key={cat.id} category={cat} />
        ))}
      </div>
    </div>
  );
}
