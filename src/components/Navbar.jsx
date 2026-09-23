import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { Search, Menu, X, Facebook, Instagram } from 'lucide-react';
import { baseUrl } from '../constants';
import { formatNewsDate } from '../utils/dateFormat';
import AdBanner from './AdBanner';
import styles from '../styles/Navbar.module.css';

export default function Navbar() {
  const { lang, toggleLang, t } = useLanguage();
  const { settings } = useSettings();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState('');
  const [activeScrollSlug, setActiveScrollSlug] = useState('home');

  // Fetch categories
  useEffect(() => {
    fetch(`${baseUrl}/api/categories`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCategories(data);
        }
      })
      .catch((err) => console.error('Failed to load categories:', err));
  }, []);

  // Update date based on selected language (AD in English, Bikram Sambat in Nepali)
  useEffect(() => {
    const updateDate = () => {
      setCurrentDate(formatNewsDate(new Date(), lang, 'full'));
    };

    updateDate();
    const timer = setInterval(updateDate, 60000);
    return () => clearInterval(timer);
  }, [lang]);

  // Close mobile menu on page navigate
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  // Highlight active category link while scrolling on the Home page
  useEffect(() => {
    if (location.pathname !== '/') {
      return undefined;
    }

    const handleScroll = () => {
      const sections = document.querySelectorAll('[data-section-slug]');
      if (sections.length === 0) return;

      const scrollOffset = 110;
      let current = 'home';

      sections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= scrollOffset && rect.bottom > scrollOffset) {
          current = sec.getAttribute('data-section-slug') || 'home';
        }
      });

      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (atBottom) {
        current = sections[sections.length - 1].getAttribute('data-section-slug') || 'home';
      }

      setActiveScrollSlug(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname, categories]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setMobileMenuOpen(false);
    } else {
      toast.warning(t('Please enter a keyword to search.', 'खोज्नको लागि कृपया शब्द लेख्नुहोस्।'));
    }
  };

  const handleLanguageToggle = () => {
    const nextLang = lang === 'en' ? 'ne' : 'en';
    toggleLang();
    toast.info(nextLang === 'ne' ? 'नेपाली भाषामा परिवर्तन गरियो।' : 'Switched to English.');
  };

  const isLinkActive = (path) => {
    if (path === '/' && location.pathname === '/') {
      return activeScrollSlug === 'home';
    }
    return location.pathname === path;
  };

  const isCategoryActive = (slug) => {
    if (location.pathname === '/') {
      return activeScrollSlug === slug;
    }
    return location.pathname === `/category/${slug}`;
  };

  return (
    <>
      {/* Top Info Bar */}
      <header className={styles.navbar}>
        <div className={styles.topBar}>
          <div className={`${styles.topBarContainer} container`}>
            <div className={styles.dateInfo}>{currentDate}</div>
            <div className={styles.topRight}>
              <div className={styles.socials}>
                {settings?.facebook && (
                  <a href={settings.facebook} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} aria-label="Facebook">
                    <Facebook size={16} />
                  </a>
                )}
                {settings?.instagram && (
                  <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} aria-label="Instagram">
                    <Instagram size={16} />
                  </a>
                )}
              </div>
              <button onClick={handleLanguageToggle} className={styles.langToggle} aria-label="Toggle Language">
                {lang === 'en' ? 'नेपाली' : 'English'}
              </button>
            </div>
          </div>
        </div>

        {/* Header Ad Slot (renders only when an active header ad exists) */}
        <div className="container">
          <AdBanner position="header" className={styles.headerAdSlot} />
        </div>
      </header>

      {/* Single Sticky Navigation Bar with Logo + Links + Search */}
      <nav className={styles.navMenu}>
        <div className={`${styles.navContainer} container`}>
          <Link to="/" className={styles.logoArea}>
            {settings?.logo ? (
              <img 
                src={settings.logo.startsWith('http') ? settings.logo : `${baseUrl}/${settings.logo}`} 
                alt={t(settings.site_name_en, settings.site_name_ne)} 
                className={styles.logoImage}
                style={{ height: `${settings.logo_size || 52}px` }}
              />
            ) : (
              <span className={styles.logoText}>{settings ? t(settings.site_name_en, settings.site_name_ne) : 'News Management System'}</span>
            )}
          </Link>

          <ul className={`${styles.navLinks} ${mobileMenuOpen ? styles.navLinksActive : ''}`}>
            <li className={isLinkActive('/') ? styles.navItemActive : styles.navItem}>
              <Link to="/">{t('Home', 'गृहपृष्ठ')}</Link>
            </li>
            {categories.map((cat) => (
              <li key={cat.id} className={isCategoryActive(cat.slug) ? styles.navItemActive : styles.navItem}>
                <Link to={`/category/${cat.slug}`}>{t(cat.name_en, cat.name_ne)}</Link>
              </li>
            ))}
            <li className={isLinkActive('/gallery') ? styles.navItemActive : styles.navItem}>
              <Link to="/gallery">{t('Gallery', 'ग्यालरी')}</Link>
            </li>
            <li className={isLinkActive('/about') ? styles.navItemActive : styles.navItem}>
              <Link to="/about">{t('About Us', 'हाम्रो बारेमा')}</Link>
            </li>
            {mobileMenuOpen && (
              <li className={styles.navItem} style={{ width: '100%' }}>
                <form onSubmit={handleSearchSubmit} className={styles.searchBox}>
                  <input
                    type="text"
                    placeholder={t('Search news...', 'समाचार खोज्नुहोस्...')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={styles.searchInput}
                  />
                  <button type="submit" className={styles.searchIcon}>
                    <Search size={18} />
                  </button>
                </form>
              </li>
            )}
          </ul>

          {!mobileMenuOpen && (
            <form onSubmit={handleSearchSubmit} className={`${styles.searchBox} ${styles.desktopSearch}`}>
              <input
                type="text"
                placeholder={t('Search news...', 'समाचार खोज्नुहोस्...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
              <button type="submit" className={styles.searchIcon}>
                <Search size={18} />
              </button>
            </form>
          )}

          <button className={styles.menuToggle} onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle Menu">
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>
    </>
  );
}
