import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { baseUrl } from '../constants';

const POSITION_CONFIG = {
  header: { containerStyle: { maxWidth: '728px', width: '100%' }, maxHeight: '160px' },
  footer: { containerStyle: { maxWidth: '728px', width: '100%', margin: '0 auto 2rem auto' }, maxHeight: '160px' },
  sidebar: { containerStyle: { width: '100%' }, maxHeight: '360px' },
  article: { containerStyle: { width: '100%', margin: '2rem 0' }, maxHeight: '220px' },
};

const isVideoBanner = (url) => /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url || '');

function BannerCard({ ad, maxHeight }) {
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);

  const mediaUrl = ad.image_url.startsWith('http')
    ? ad.image_url
    : `${baseUrl}/${ad.image_url.replace(/^\//, '')}`;

  const isVideo = isVideoBanner(mediaUrl);

  const sharedMediaStyle = {
    width: '100%',
    height: 'auto',
    maxHeight,
    objectFit: 'contain',
    display: 'block',
    borderRadius: 'var(--radius-md)',
  };

  const toggleSound = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const mediaElement = isVideo ? (
    <video
      ref={videoRef}
      src={mediaUrl}
      aria-label={ad.title}
      autoPlay
      loop
      muted={isMuted}
      playsInline
      style={sharedMediaStyle}
    />
  ) : (
    <img
      src={mediaUrl}
      alt={ad.title}
      style={sharedMediaStyle}
    />
  );

  const innerContent = (
    <div style={{ position: 'relative', width: '100%' }}>
      {mediaElement}
      {isVideo && (
        <button
          type="button"
          onClick={toggleSound}
          aria-label={isMuted ? 'Unmute video ad' : 'Mute video ad'}
          title={isMuted ? 'Turn sound on' : 'Mute sound'}
          style={{
            position: 'absolute',
            right: '10px',
            bottom: '10px',
            zIndex: 3,
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            color: '#ffffff',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)',
          }}
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      )}
    </div>
  );

  return (
    <div
      style={{
        overflow: 'hidden',
        borderRadius: 'var(--radius-md)',
        backgroundColor: '#ffffff',
        border: '1px solid var(--border-light)',
      }}
    >
      {ad.link_url ? (
        <a
          href={ad.link_url}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'block', width: '100%' }}
        >
          {innerContent}
        </a>
      ) : (
        innerContent
      )}
    </div>
  );
}

export default function AdBanner({ position, className = '', style = {} }) {
  const [ads, setAds] = useState([]);

  useEffect(() => {
    fetch(`${baseUrl}/api/advertisements`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const filtered = data.filter((ad) => ad.position === position && Number(ad.status) === 1);
          setAds(filtered);
        }
      })
      .catch((err) => console.error('Failed to load advertisements:', err));
  }, [position]);

  // Hide empty ad slots cleanly until an active ad is added in Admin -> Advertisements
  if (ads.length === 0) {
    return null;
  }

  const config = POSITION_CONFIG[position] || POSITION_CONFIG.article;

  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        ...config.containerStyle,
        ...style
      }}
    >
      {ads.map((ad) => (
        <BannerCard key={ad.id} ad={ad} maxHeight={config.maxHeight} />
      ))}
    </div>
  );
}
