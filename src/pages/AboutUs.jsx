import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { Mail, Phone, MapPin } from 'lucide-react';
import styles from '../styles/NewsDetail.module.css'; // Reuse article body typography

export default function AboutUs() {
  const { t } = useLanguage();
  const { settings, loading } = useSettings();

  if (loading) {
    return (
      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        <div className="shimmer-loading" style={{ height: '400px', borderRadius: '16px' }}></div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <article className={styles.articleWrapper} style={{ marginTop: '2rem' }}>
        <h1 className={styles.title} style={{ borderBottom: '2px solid var(--border-color)', paddingBottom: '1rem' }}>
          {t('About Us', 'हाम्रो बारेमा')}
        </h1>

        <div className={styles.content} style={{ marginTop: '2rem' }}>
          {settings?.about_us_en || settings?.about_us_ne ? (
            t(settings.about_us_en, settings.about_us_ne).split('\n').filter(p => p.trim() !== '').map((para, idx) => (
              <p key={idx}>{para}</p>
            ))
          ) : (
            <p>{t('Information about this news portal is coming soon.', 'यस समाचार पोर्टलको बारेमा जानकारी चाँडै आउँदैछ।')}</p>
          )}
        </div>

        {/* Contact details section inside About Us */}
        <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid var(--border-color)' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>
            {t('Contact Information', 'सम्पर्क विवरण')}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', fontSize: '1rem' }}>
            {settings?.address_en && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <MapPin size={20} style={{ color: 'var(--primary)' }} />
                <span>{t(settings.address_en, settings.address_ne)}</span>
              </div>
            )}
            {settings?.contact_phone && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Phone size={20} style={{ color: 'var(--primary)' }} />
                <span>{settings.contact_phone}</span>
              </div>
            )}
            {settings?.contact_email && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Mail size={20} style={{ color: 'var(--primary)' }} />
                <span>{settings.contact_email}</span>
              </div>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
