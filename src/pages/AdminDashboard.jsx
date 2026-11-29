import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { baseUrl } from '../constants';
import { 
  Newspaper, 
  FolderOpen, 
  Image, 
  Megaphone, 
  CheckCircle, 
  XCircle,
  Clock
} from 'lucide-react';
import styles from '../styles/Admin.module.css';

export default function AdminDashboard() {
  const { token } = useAuth();
  const toast = useToast();
  
  const [stats, setStats] = useState({
    news: 0,
    categories: 0,
    gallery: 0,
    ads: 0
  });
  const [recentNews, setRecentNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const headers = { 'Authorization': `Bearer ${token}` };

        // Fetch metrics in parallel
        const [newsRes, catsRes, galleryRes, adsRes] = await Promise.all([
          fetch(`${baseUrl}/api/news`, { headers }),
          fetch(`${baseUrl}/api/categories`, { headers }),
          fetch(`${baseUrl}/api/gallery`, { headers }),
          fetch(`${baseUrl}/api/advertisements`, { headers })
        ]);

        const news = await newsRes.json();
        const cats = await catsRes.json();
        const gallery = await galleryRes.json();
        const ads = await adsRes.json();

        setStats({
          news: Array.isArray(news) ? news.length : 0,
          categories: Array.isArray(cats) ? cats.length : 0,
          gallery: Array.isArray(gallery) ? gallery.length : 0,
          ads: Array.isArray(ads) ? ads.length : 0
        });

        if (Array.isArray(news)) {
          setRecentNews(news.slice(0, 5));
        }
      } catch (err) {
        console.error('Error loading dashboard stats:', err);
        toast.error('Failed to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [token, toast]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="shimmer-loading" style={{ height: '120px', borderRadius: '12px' }}></div>
          ))}
        </div>
        <div className="shimmer-loading" style={{ height: '300px', borderRadius: '12px' }}></div>
      </div>
    );
  }

  const metricCards = [
    { title: 'Total News Articles', value: stats.news, icon: <Newspaper size={24} />, color: 'var(--primary)' },
    { title: 'Categories', value: stats.categories, icon: <FolderOpen size={24} />, color: '#10b981' },
    { title: 'Gallery Images', value: stats.gallery, icon: <Image size={24} />, color: '#f59e0b' },
    { title: 'Active Ads', value: stats.ads, icon: <Megaphone size={24} />, color: '#ec4899' }
  ];

  return (
    <div>
      <div className={styles.viewHeader}>
        <h1 className={styles.viewTitle}>Dashboard Overview</h1>
      </div>

      {/* Metrics Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2.5rem'
      }}>
        {metricCards.map((card, idx) => (
          <div key={idx} style={{
            backgroundColor: '#ffffff',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '1.5rem',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '600' }}>{card.title}</span>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', marginTop: '0.25rem', fontFamily: 'var(--font-heading)' }}>
                {card.value}
              </h2>
            </div>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: `${card.color}15`,
              color: card.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Recent Articles Table */}
      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Clock size={20} style={{ color: 'var(--primary)' }} />
        <span>Recent News Articles</span>
      </h2>

      <div className={styles.cardContainer}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Title (English)</th>
                <th>Title (Nepali)</th>
                <th>Category</th>
                <th>Status</th>
                <th>Date Published</th>
              </tr>
            </thead>
            <tbody>
              {recentNews.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No news articles created yet.
                  </td>
                </tr>
              ) : (
                recentNews.map((art) => (
                  <tr key={art.id}>
                    <td style={{ fontWeight: '600', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {art.title_en}
                    </td>
                    <td style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {art.title_ne}
                    </td>
                    <td>
                      <span style={{
                        padding: '0.25rem 0.5rem',
                        backgroundColor: '#f1f5f9',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.8rem',
                        fontWeight: '600'
                      }}>
                        {art.category_name_en || 'None'}
                      </span>
                    </td>
                    <td>
                      {Number(art.published) === 1 ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: '#10b981', fontWeight: '600', fontSize: '0.85rem' }}>
                          <CheckCircle size={14} /> Published
                        </span>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>
                          <XCircle size={14} /> Hidden
                        </span>
                      )}
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {new Date(art.published_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
