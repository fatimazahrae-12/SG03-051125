import React from 'react';

function PrimaryButton({ children, onClick, className = '', type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`primary-cta inline-flex items-center justify-center ${className}`}
    >
      {children}
    </button>
  );
}

export default PrimaryButton;
