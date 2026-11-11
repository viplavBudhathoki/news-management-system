import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import styles from '../styles/NewsDetail.module.css';

export default function PrivacyPolicy() {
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
          {t('Privacy Policy', 'गोपनीयता नीति')}
        </h1>

        <div className={styles.content} style={{ marginTop: '2rem' }}>
          {settings?.privacy_policy_en || settings?.privacy_policy_ne ? (
            t(settings.privacy_policy_en, settings.privacy_policy_ne).split('\n').filter(p => p.trim() !== '').map((para, idx) => (
              <p key={idx}>{para}</p>
            ))
          ) : (
            <p>{t('Privacy Policy is currently under review.', 'गोपनीयता नीति हाल समीक्षा अन्तर्गत छ।')}</p>
          )}
        </div>
      </article>
    </div>
  );
}
