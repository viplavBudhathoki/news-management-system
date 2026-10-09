import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onPageChange, prevLabel = 'Prev', nextLabel = 'Next' }) {
  if (!totalPages || totalPages <= 1) {
    return null;
  }

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  const buttonStyle = (isActive, isDisabled) => ({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.25rem',
    minWidth: '38px',
    height: '38px',
    padding: '0 0.75rem',
    borderRadius: 'var(--radius-sm)',
    fontFamily: 'var(--font-heading)',
    fontWeight: '600',
    fontSize: '0.88rem',
    border: isActive ? '1px solid var(--primary)' : '1px solid var(--border-color)',
    backgroundColor: isActive ? 'var(--primary)' : '#ffffff',
    color: isActive ? '#ffffff' : isDisabled ? '#94a3b8' : 'var(--text-main)',
    cursor: isDisabled ? 'not-allowed' : 'pointer',
    opacity: isDisabled ? 0.6 : 1,
    boxShadow: isActive ? '0 4px 12px var(--primary-glow)' : 'var(--shadow-sm)',
    transition: 'var(--transition-fast)'
  });

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '0.5rem',
      marginTop: '2.5rem'
    }}>
      <button
        type="button"
        onClick={() => page > 1 && onPageChange(page - 1)}
        disabled={page <= 1}
        style={buttonStyle(false, page <= 1)}
      >
        <ChevronLeft size={16} />
        <span>{prevLabel}</span>
      </button>

      {pages.map((num) => (
        <button
          key={num}
          type="button"
          onClick={() => onPageChange(num)}
          style={buttonStyle(num === page, false)}
        >
          {num}
        </button>
      ))}

      <button
        type="button"
        onClick={() => page < totalPages && onPageChange(page + 1)}
        disabled={page >= totalPages}
        style={buttonStyle(false, page >= totalPages)}
      >
        <span>{nextLabel}</span>
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
