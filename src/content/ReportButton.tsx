import React from 'react';

interface Props {
  onClick: () => void;
}

export const ReportButton: React.FC<Props> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      title="Report AI content"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        background: 'rgba(255, 255, 255, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        color: '#fff',
        cursor: 'pointer',
        padding: '8px 14px',
        margin: '0 4px',
        borderRadius: '18px',
        fontSize: '14px',
        fontWeight: '500',
        fontFamily: 'Roboto, Arial, sans-serif',
        transition: 'all 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
      }}
    >
      <span style={{ fontSize: '16px' }}>🤖</span>
      <span>Report AI</span>
    </button>
  );
};
