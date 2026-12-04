import React, { useState } from 'react';
import { COMPANY_INFO } from '../config/company';

interface IconProps {
  className?: string;
}

interface EmblemImageProps {
  src: string;
  alt?: string;
  className?: string;
  fallback: React.ReactNode;
}

const OfficialEmblemImage: React.FC<EmblemImageProps> = ({
  src,
  alt = '',
  className = 'h-full w-full',
  fallback,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-contain select-none`}
    />
  );
};

export const WhatsAppLogo: React.FC<IconProps> = ({ className = 'h-full w-full' }) => (
  <OfficialEmblemImage
    src={COMPANY_INFO.emblems.whatsapp}
    className={className}
    fallback={
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
        <path
          d="M12.03 2C6.51 2 2.02 6.48 2.02 12c0 1.94.55 3.76 1.51 5.3L2 22l4.85-1.48A9.96 9.96 0 0 0 12.03 22c5.52 0 10.01-4.48 10.01-10S17.55 2 12.03 2Z"
          fill="#25D366"
        />
        <path
          d="M16.95 14.37c-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.15-.42-2.19-1.35-.81-.72-1.36-1.61-1.52-1.88-.16-.27-.02-.42.12-.55.12-.12.27-.32.41-.48.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.14-.61-1.47-.84-2.01-.22-.53-.44-.46-.61-.47h-.52c-.18 0-.48.07-.73.34-.25.27-.95.93-.95 2.27s.98 2.63 1.11 2.81c.14.18 1.92 2.93 4.65 4.11.65.28 1.16.45 1.55.57.65.21 1.25.18 1.72.11.52-.08 1.6-.65 1.83-1.29.23-.63.23-1.18.16-1.29-.07-.11-.25-.18-.52-.32Z"
          fill="#FFFFFF"
        />
      </svg>
    }
  />
);

export const InstagramLogo: React.FC<IconProps> = ({ className = 'h-full w-full' }) => (
  <OfficialEmblemImage
    src={COMPANY_INFO.emblems.instagram}
    className={className}
    fallback={
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
        <defs>
          <radialGradient id="ig-grad-corpore" cx="30%" cy="107%" r="150%">
            <stop offset="0%" stopColor="#fdf497" />
            <stop offset="5%" stopColor="#fdf497" />
            <stop offset="45%" stopColor="#fd5949" />
            <stop offset="60%" stopColor="#d6249f" />
            <stop offset="90%" stopColor="#285AEB" />
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#ig-grad-corpore)" />
        <rect
          x="5.75"
          y="5.75"
          width="12.5"
          height="12.5"
          rx="3.6"
          stroke="#FFFFFF"
          strokeWidth="1.65"
        />
        <circle cx="12" cy="12" r="3.1" stroke="#FFFFFF" strokeWidth="1.65" />
        <circle cx="16.15" cy="7.85" r="1.05" fill="#FFFFFF" />
      </svg>
    }
  />
);

export const GoogleLogo: React.FC<IconProps> = ({ className = 'h-full w-full' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      d="M21.8 12.23c0-.72-.06-1.41-.18-2.08H12v3.94h5.49a4.69 4.69 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.05-4.4 3.05-7.5Z"
      fill="#4285F4"
    />
    <path
      d="M12 22c2.75 0 5.06-.91 6.75-2.47l-3.3-2.56c-.91.61-2.08.98-3.45.98-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64A9.99 9.99 0 0 0 12 22Z"
      fill="#34A853"
    />
    <path
      d="M6.3 13.75a5.99 5.99 0 0 1 0-3.5V7.61H2.89a9.99 9.99 0 0 0 0 8.78l3.41-2.64Z"
      fill="#FBBC05"
    />
    <path
      d="M12 6.05c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.05 3.01 14.74 2 12 2A9.99 9.99 0 0 0 2.89 7.61l3.41 2.64c.8-2.41 3.05-4.2 5.7-4.2Z"
      fill="#EA4335"
    />
  </svg>
);

export const GoogleMapsLogo: React.FC<IconProps> = ({ className = 'h-full w-full' }) => (
  <OfficialEmblemImage
    src={COMPANY_INFO.emblems.googleMaps}
    className={className}
    fallback={
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
        <path
          d="M14.77 2.52A6.97 6.97 0 0 0 12 2a7 7 0 0 0-5.41 2.56l3.48 2.92 4.7-4.96Z"
          fill="#EA4335"
        />
        <path
          d="M6.59 4.56A6.97 6.97 0 0 0 5 9c0 1.46.45 2.79 1.24 3.96l3.83-5.48-3.48-2.92Z"
          fill="#4285F4"
        />
        <path
          d="M12 11.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Zm2.77-8.98-4.7 4.96 3.74 3.14 4.46-5.29a7.01 7.01 0 0 0-3.5-2.81Z"
          fill="#1A73E8"
        />
        <path
          d="M6.24 12.96c1.21 1.79 3.04 3.63 4.35 5.44.49.68.92 1.49 1.15 2.41.07.28.45.28.52 0 .23-.92.66-1.73 1.15-2.41l-3.6-4.08-3.57-1.36Z"
          fill="#FBBC04"
        />
        <path
          d="M18.27 5.33 13.81 10.62l-.41.48c-.4.33-.88.4-1.4.4-.52 0-1-.07-1.4-.4l-.79 1.48 3.6 4.08c1.31-1.81 3.14-3.65 4.35-5.44A6.97 6.97 0 0 0 19 9a6.94 6.94 0 0 0-.73-3.67Z"
          fill="#34A853"
        />
        <circle cx="12" cy="9" r="2.2" fill="#FFFFFF" />
      </svg>
    }
  />
);

export const UberLogo: React.FC<IconProps> = ({ className = 'h-full w-full' }) => (
  <OfficialEmblemImage
    src={COMPANY_INFO.emblems.uber}
    className={className}
    fallback={
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#111111" />
        <path
          d="M12 6.5a5.5 5.5 0 1 0 5.5 5.5A5.5 5.5 0 0 0 12 6.5Zm0 8.5a3 3 0 1 1 3-3 3 3 0 0 1-3 3Z"
          fill="#FFFFFF"
        />
        <rect x="6.2" y="10.8" width="4.6" height="2.4" rx="0.4" fill="#111111" />
        <rect x="10.6" y="10.6" width="2.8" height="2.8" rx="0.4" fill="#FFFFFF" />
      </svg>
    }
  />
);

export const WazeLogo: React.FC<IconProps> = ({ className = 'h-full w-full' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <rect x="2" y="2" width="20" height="20" rx="5" fill="#33CCFF" />
    <path
      d="M12.3 5.8c-3.35 0-5.95 2.4-5.95 5.5 0 1.42.54 2.43 1.07 3.06-.2.45-.58.96-1.17 1.19-.24.1-.2.45.05.51.72.18 1.66.15 2.48-.25.92.42 2.13.69 3.52.69 3.63 0 6.2-2.25 6.2-5.35 0-3.1-2.62-5.35-6.2-5.35Z"
      fill="#FFFFFF"
      stroke="#1C274C"
      strokeWidth="1.2"
    />
    <circle cx="10.7" cy="10.4" r="0.85" fill="#1C274C" />
    <circle cx="14.3" cy="10.4" r="0.85" fill="#1C274C" />
    <path
      d="M10.4 12.6c.55.75 1.4 1.1 2.2 1.1.85 0 1.65-.35 2.15-1.1"
      stroke="#1C274C"
      strokeWidth="1.15"
      strokeLinecap="round"
    />
    <circle cx="9.6" cy="17.1" r="1.15" fill="#1C274C" />
    <circle cx="15" cy="17.1" r="1.15" fill="#1C274C" />
  </svg>
);

export const WifiSymbol: React.FC<IconProps> = ({ className = 'h-full w-full' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      d="M3.2 9.4a13.2 13.2 0 0 1 17.6 0"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M6.4 12.8a8.8 8.8 0 0 1 11.2 0"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M9.6 16.2a4.3 4.3 0 0 1 4.8 0"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <circle cx="12" cy="19.2" r="1.3" fill="currentColor" />
  </svg>
);
