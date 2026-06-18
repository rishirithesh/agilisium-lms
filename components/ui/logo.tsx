import React from 'react';

type Props = {
  size?: number; // height in rem (eg 3 -> h-12)
  className?: string;
  alt?: string;
};

export default function Logo({ size = 3, className = '', alt = 'Agilisium' }: Props) {
  const h = `${size * 4}`; // rem to px-ish for tailwind h-* mapping (4 -> h-16)
  // We'll render the favicon.ico which is small and suitable for subtle branding
  return (
    <img
      src="/favicon.ico"
      alt={alt}
      className={`inline-block h-${size * 4} w-auto ${className}`}
      // fallback style in case Tailwind h-* class doesn't match exact value
      style={{ height: `${size * 1}rem`, width: 'auto' }}
    />
  );
}
