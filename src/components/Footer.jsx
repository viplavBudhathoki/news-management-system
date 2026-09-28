import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { Mail, Phone, MapPin, Facebook, Instagram } from 'lucide-react';
import { baseUrl } from '../constants';
import AdBanner from './AdBanner';
import styles from '../styles/Footer.module.css';

export default function Footer() {
  const { t } = useLanguage();
  const { settings } = useSettings();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetch(`${baseUrl}/api/categories`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCategories(data.slice(0, 5)); // Limit to 5 categories in footer
        }
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <footer className={styles.footer}>
      <div className="container">
        <AdBanner position="footer" />
      </div>
      <div className={`${styles.grid} container`}>
        {/* Brand Column */}
        <div className={styles.brandCol}>
          <Link to="/">
            {settings?.logo ? (
              <img
                src={`${baseUrl}/${settings.logo}`}
                alt="Logo"
                className={styles.logoImage}
                style={{ height: `${Math.min(settings.logo_size || 52, 96)}px` }}
              />
            ) : (
              <span className={styles.logoText}>{settings ? t(settings.site_name_en, settings.site_name_ne) : 'Sajha News'}</span>
            )}
          </Link>
          <p className={styles.aboutText}>
            {settings ? t(settings.about_us_en, settings.about_us_ne) : ''}
          </p>
        </div>

        {/* Quick Links Column */}
        <div>
          <h3 className={styles.colTitle}>{t('Categories', 'श्रेणीहरू')}</h3>
          <ul className={styles.linksList}>
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link to={`/category/${cat.slug}`}>{t(cat.name_en, cat.name_ne)}</Link>
              </li>
            ))}
            <li>
              <Link to="/gallery">{t('Gallery', 'ग्यालरी')}</Link>
            </li>
          </ul>
        </div>

        {/* Contact Info Column */}
        <div>
          <h3 className={styles.colTitle}>{t('Contact Us', 'सम्पर्क गर्नुहोस्')}</h3>
          <div className={styles.contactInfo}>
            {settings?.address_en && (
              <div className={styles.contactItem}>
                <MapPin size={18} className={styles.contactIcon} />
                <span>{t(settings.address_en, settings.address_ne)}</span>
              </div>
            )}
            {settings?.contact_phone && (
              <div className={styles.contactItem}>
                <Phone size={18} className={styles.contactIcon} />
                <span>{settings.contact_phone}</span>
              </div>
            )}
            {settings?.contact_email && (
              <div className={styles.contactItem}>
                <Mail size={18} className={styles.contactIcon} />
                <span>{settings.contact_email}</span>
              </div>
            )}
          </div>
        </div>

        {/* Social Columns */}
        <div>
          <h3 className={styles.colTitle}>{t('Follow Us', 'हामीलाई पछ्याउनुहोस्')}</h3>
          <div className={styles.socials}>
            {settings?.facebook && (
              <a href={settings.facebook} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} aria-label="Facebook">
                <Facebook size={20} />
              </a>
            )}
            {settings?.instagram && (
              <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} aria-label="Instagram">
                <Instagram size={20} />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className={styles.bottomBar}>
        <div className={`${styles.bottomContainer} container`}>
          <div>
            {settings?.copyright || `© ${new Date().getFullYear()} Sajha News. All Rights Reserved.`}
          </div>
          <div className={styles.bottomLinks}>
            <Link to="/about">{t('About Us', 'हाम्रो बारेमा')}</Link>
            <Link to="/privacy">{t('Privacy Policy', 'गोपनीयता नीति')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
