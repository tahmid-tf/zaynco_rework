import React from 'react';

export function getTechLogo(name: string, color: string): React.ReactNode {
  const normalized = name.toLowerCase().trim();

  // 1. REACT / REACT NATIVE
  if (normalized.includes('react')) {
    return (
      <svg viewBox="0 0 100 100" fill="none" stroke="#61DAFB" strokeWidth="6" className="w-5 h-5">
        <ellipse cx="50" cy="50" rx="15" ry="40" transform="rotate(30 50 50)" />
        <ellipse cx="50" cy="50" rx="15" ry="40" transform="rotate(90 50 50)" />
        <ellipse cx="50" cy="50" rx="15" ry="40" transform="rotate(150 50 50)" />
        <circle cx="50" cy="50" r="8" fill="#61DAFB" />
      </svg>
    );
  }

  // 2. TYPESCRIPT / TS
  if (normalized === 'typescript' || normalized === 'ts') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#3178C6" />
        <text
          x="17"
          y="19"
          fill="white"
          fontSize="11"
          fontFamily="system-ui, sans-serif"
          fontWeight="bold"
          textAnchor="end"
        >
          TS
        </text>
      </svg>
    );
  }

  // 3. JAVASCRIPT / JS
  if (normalized === 'javascript' || normalized === 'js') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#F7DF1E" />
        <text
          x="17"
          y="19"
          fill="#000000"
          fontSize="11"
          fontFamily="system-ui, sans-serif"
          fontWeight="bold"
          textAnchor="end"
        >
          JS
        </text>
      </svg>
    );
  }

  // 4. NEXT.JS
  if (normalized === 'next.js') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        <circle cx="12" cy="12" r="10" fill="black" stroke="#333333" strokeWidth="1" />
        <path
          d="M9 17V7l7.5 10H15V7"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // 5. PYTHON
  if (normalized === 'python') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#3776AB' }}>
        <path d="M11.9 2C6.5 2 6.7 4.3 6.7 4.3l.1 2.3h5.1v.7H6.8s-4.4.5-4.4 4.8c0 4.3 3.8 4.2 3.8 4.2h2.3v-3.2c0-2.4 2-4.4 4.4-4.4h3.2v-2s.3-4.4-4.2-4.4zm.2 14.8c0 .4-.3.7-.7.7-.4 0-.7-.3-.7-.7 0-.4.3-.7.7-.7.4 0 .7.3.7.7zm0 5.2c5.4 0 5.2-2.3 5.2-2.3l-.1-2.3h-5.1v-.7h5.1s4.4-.5 4.4-4.8c0-4.3-3.8-4.2-3.8-4.2h-2.3v3.2c0 2.4-2 4.4-4.4 4.4h-3.2v2s-.3 4.4 4.2 4.4zm-4.4-7.2c0-.4.3-.7.7-.7.4 0 .7.3.7.7 0 .4-.3.7-.7.7-.4 0-.7-.3-.7-.7z" />
      </svg>
    );
  }

  // 6. NODE.JS / NODE
  if (normalized === 'node.js' || normalized === 'node') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#339933' }}>
        <path d="M12 2L4 6.5v9L12 20l8-4.5v-9L12 2zm-1.2 13.5v-7l5.2 3-5.2 4z" />
      </svg>
    );
  }

  // 7. FIGMA
  if (normalized === 'figma') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        <path
          d="M12 2a3.5 3.5 0 0 0-3.5 3.5c0 1.93 1.57 3.5 3.5 3.5s3.5-1.57 3.5-3.5A3.5 3.5 0 0 0 12 2z"
          fill="#F24E1E"
        />
        <path
          d="M8.5 9A3.5 3.5 0 0 0 5 12.5c0 1.93 1.57 3.5 3.5 3.5S12 14.43 12 12.5A3.5 3.5 0 0 0 8.5 9z"
          fill="#A259FF"
        />
        <path d="M8.5 2a3.5 3.5 0 0 0-3.5 3.5C5 7.43 6.57 9 8.5 9H12V2H8.5z" fill="#F24E1E" />
        <path
          d="M8.5 16a3.5 3.5 0 0 0-3.5 3.5C5 21.43 6.57 23 8.5 23s3.5-1.57 3.5-3.5v-3.5H8.5z"
          fill="#0ACF83"
        />
        <path d="M15.5 9A3.5 3.5 0 0 0 12 12.5v3.5h3.5a3.5 3.5 0 0 0 0-7z" fill="#1ABCFE" />
      </svg>
    );
  }

  // 8. WEBFLOW
  if (normalized === 'webflow') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#4353FF' }}>
        <path d="M19.9 5.86c-.57 0-1.04.42-1.12.98l-1.37 9.42c-.08.57-.57.98-1.14.98-.56 0-1.05-.42-1.13-.98l-1.25-8.52c-.08-.57-.57-.98-1.14-.98-.56 0-1.05.42-1.13.98l-1.25 8.52c-.08.57-.57.98-1.14.98-.56 0-1.05-.42-1.13-.98L6.44 6.84A1.14 1.14 0 0 0 5.3 5.86H2v12.28h3.3c.57 0 1.04-.42 1.12-.98l1.37-9.42c.08-.57.57-.98 1.14-.98.56 0 1.05.42 1.13.98l1.25 8.52c.08.57.57.98 1.14.98.56 0 1.05-.42 1.13-.98l1.25-8.52c.08-.57.57-.98 1.14-.98.56 0 1.05.42 1.13.98l1.37 9.42c.08.57.57.98 1.14.98H22V5.86h-2.1z" />
      </svg>
    );
  }

  // 9. HTML5
  if (normalized === 'html5') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#E34F26' }}>
        <path d="M1.5 2L3.5 22l8.5 2.5 8.5-2.5L22.5 2H1.5zm16.5 6H8.5l.2 2H18l-.6 6-5.4 1.5-5.4-1.5-.4-3.5h2l.2 2 3.6 1 3.6-1 .4-3.5H7.5l-.6-6h11.2l-.6 6z" />
      </svg>
    );
  }

  // 10. CSS
  if (normalized === 'css') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#1572B6' }}>
        <path d="M1.5 2L3.5 22l8.5 2.5 8.5-2.5L22.5 2H1.5zm16.5 6H7.8l.2 2h9.6l-.6 6-5 1.4-5-1.4-.3-3H8.7l.1 1.5 3.2.9 3.2-.9.3-3.1H7.4l-.4-4h11.4l-.4 4z" />
      </svg>
    );
  }

  // 11. SASS
  if (normalized === 'sass') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#CC6699' }}>
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.36 12.2c-.22.56-.63 1-1.22 1.3-.59.3-1.27.45-2.03.45-.76 0-1.43-.15-2.02-.45-.59-.3-1-.74-1.22-1.3-.22-.56-.33-1.21-.33-1.95s.11-1.39.33-1.95c.22-.56.63-1 1.22-1.3.59-.3 1.26-.45 2.02-.45.76 0 1.44.15 2.03.45.59.3 1 .74 1.22 1.3.22.56.33 1.21.33 1.95s-.11 1.39-.33 1.95z" />
      </svg>
    );
  }

  // 12. BOOTSTRAP
  if (normalized === 'bootstrap') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#7952B3' }}>
        <path d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 4H7.5v12H11c1.5 0 2.5-.8 2.5-2 0-1-.6-1.6-1.5-1.8.8-.2 1.3-.8 1.3-1.7 0-1.2-.9-2.5-2.3-2.5zm0 3.5h-1.5v-2H11c.5 0 1 .3 1 1s-.5 1-1 1zm.5 4.5H9.5v-2.5h1.5c.6 0 1 .4 1 1.2 0 .9-.4 1.3-1 1.3z" />
      </svg>
    );
  }

  // 13. VUE.JS / VUE
  if (normalized.includes('vue')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        <path d="M24 1.5L12 22.5 0 1.5h5.5L12 13l6.5-11.5H24z" fill="#41B883" />
        <path d="M18.5 1.5L12 13 5.5 1.5H0L12 22.5 24 1.5H18.5z" fill="#35495E" />
      </svg>
    );
  }

  // 14. ANDROID
  if (normalized === 'android') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#3DDC84' }}>
        <path d="M17.5 10c.8 0 1.5-.7 1.5-1.5S18.3 7 17.5 7 16 7.7 16 8.5s.7 1.5 1.5 1.5zm-11 0c.8 0 1.5-.7 1.5-1.5S7.3 7 6.5 7 5 7.7 5 8.5s.7 1.5 1.5 1.5zm6.5 6.5c2.5 0 4.5-2 4.5-4.5h-9c0 2.5 2 4.5 4.5 4.5zm8-11.5L22 4.1c.3-.3.3-.8 0-1.1s-.8-.3-1.1 0L19.8 4c-1-.7-2.3-1-3.8-1s-2.8.3-3.8 1l-1.1-1c-.3-.3-.8-.3-1.1 0s-.3.8 0 1.1l1.1 1c-1.8 1.4-3 3.5-3.2 6H21c-.2-2.5-1.4-4.6-3.2-6z" />
      </svg>
    );
  }

  // 15. SWIFT
  if (normalized === 'swift') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#F05138' }}>
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3.3 15.2c-2.3.9-4.8.4-6.5-1.3-1.7-1.7-2.2-4.2-1.3-6.5l4 4 3.8-3.8-4-4 4 4z" />
      </svg>
    );
  }

  // 16. KOTLIN
  if (normalized === 'kotlin') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        <path d="M22 2H2v20h20L12 12 22 2z" fill="url(#kotlin-grad)" />
        <defs>
          <linearGradient
            id="kotlin-grad"
            x1="2"
            y1="22"
            x2="22"
            y2="2"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#E44857" />
            <stop offset="0.5" stopColor="#C711E1" />
            <stop offset="1" stopColor="#7F52FF" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  // 17. GRAPHQL
  if (normalized === 'graphql') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#E10098' }}>
        <path d="M12 2L2.5 7.5v11L12 22l9.5-3.5v-11L12 2zm0 3.3L19 9.3v5.4L12 18.7 5 14.7V9.3l7-4zm0 2.9c.7 0 1.3.6 1.3 1.3s-.6 1.3-1.3 1.3-1.3-.6-1.3-1.3.6-1.3 1.3-1.3z" />
      </svg>
    );
  }

  // 18. GOOGLE / GOOGLE ADS / GOOGLE ANALYTICS / GA4 / LOOKER STUDIO / GOOGLE AI STUDIO
  if (normalized.includes('google') || normalized === 'ga4' || normalized.includes('looker')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        <path
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          fill="#4285F4"
        />
        <path
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          fill="#34A853"
        />
        <path
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          fill="#EA4335"
        />
      </svg>
    );
  }

  // 19. META / META ADS
  if (normalized.includes('meta')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#0668E1' }}>
        <path d="M17.65 6c-1.63 0-3.12.82-4.06 2.21C12.65 6.82 11.16 6 9.53 6 6.48 6 4 8.48 4 11.53c0 3.05 2.48 5.53 5.53 5.53 1.63 0 3.12-.82 4.06-2.21.94 1.39 2.43 2.21 4.06 2.21 3.05 0 5.53-2.48 5.53-5.53C23.18 8.48 20.7 6 17.65 6zm-8.12 9c-1.93 0-3.5-1.57-3.5-3.5S7.6 8 9.53 8c1.33 0 2.5.76 3.07 1.9C11.66 11.23 10.4 13.04 9.53 15zm8.12 0c-.87-1.96-2.13-3.77-3.07-5.1 1.05-.28 2.05.27 2.65.9C17.83 11.23 19 13.04 17.65 15z" />
      </svg>
    );
  }

  // 20. SENTRY
  if (normalized === 'sentry') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#362D59' }}>
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 4c2.2 0 4 1.8 4 4s-1.8 4-4 4-4-1.8-4-4 1.8-4 4-4z" />
      </svg>
    );
  }

  // 21. OPENAI
  if (normalized === 'openai') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="w-5 h-5"
        style={{ color: '#00A27E' }}
      >
        <path d="M21.2 12.3c.3-.8.4-1.6.4-2.5 0-.9-.2-1.8-.5-2.6-.6-1.5-1.7-2.7-3.1-3.4s-3-.9-4.5-.6c-.6-.8-1.4-1.4-2.3-1.8s-1.9-.6-2.9-.5c-1.5.1-2.9.7-3.9 1.8-1-1.1-2.4-1.7-3.9-1.8-1-.1-2 .1-2.9.5-.9.4-1.7 1-2.3 1.8.3-.3.9-.3 1.5-.3h3.1c.6 0 1.1-.2 1.5-.6C4 3.9 4.2 3.4 4.2 2.8V1c0-.6.2-1.1.6-1.5.4-.4.9-.6 1.5-.6.6 0 1.1.2 1.5.6.4.4.6.9.6 1.5v3.1l.6.4c.8.5 1.5 1.2 2 2 .5.8.9 1.7 1 2.7.2 1.5-.1 3-.9 4.3L11.7 15h3.1c.6 0 1.1-.2 1.5-.6.4-.4.6-.9.6-1.5V9.8l.6-.4c.8-.5 1.7-.7 2.6-.7.9 0 1.8.2 2.6.6 1.5.8 2.5 2.1 2.9 3.7.4 1.5.2 3.1-.6 4.5l-1.8 3.1h3.1c.6 0 1.1-.2 1.5-.6.4-.4.6-.9.6-1.5v-3.1l.6-.4c.8-.5 1.7-.7 2.6-.7.9 0 1.8.2 2.6.6 1.5.8 2.5 2.1 2.9 3.7.4 1.5.2 3.1-.6 4.5" />
      </svg>
    );
  }

  // 22. POSTGRESQL
  if (normalized.includes('postgres')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#336791' }}>
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14.5c0 .83-.67 1.5-1.5 1.5S10 17.33 10 16.5V13H8v-2h2V9.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5V11h2v2h-2v3.5z" />
      </svg>
    );
  }

  // 23. REDIS
  if (normalized === 'redis') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#DC382D' }}>
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 4.25c1.24 0 2.25 1.01 2.25 2.25S13.24 10.75 12 10.75s-2.25-1.01-2.25-2.25S10.76 6.25 12 6.25zM6.5 15.5c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm11 0c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2z" />
      </svg>
    );
  }

  // 24. MONGODB
  if (normalized === 'mongodb') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#47A248' }}>
        <path d="M12 2C9.5 5.5 8 9 8 12.5c0 3.5 1.5 7 4 9.5 2.5-2.5 4-6 4-9.5C16 9 14.5 5.5 12 2zm0 15c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" />
      </svg>
    );
  }

  // 25. SUPABASE
  if (normalized === 'supabase') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#3ECF8E' }}>
        <path d="M18.2 12.6l-5.6 9.4c-.3.5-.9.7-1.4.3-.2-.1-.3-.3-.3-.5l.9-6.8h-4.3c-.6 0-1.1-.5-1.1-1.1 0-.2.1-.4.2-.6l5.6-9.4c.3-.5.9-.7 1.4-.3.2.1.3.3.3.5l-.9 6.8h4.3c.6 0 1.1.5 1.1 1.1 0 .2-.1.4-.2.6z" />
      </svg>
    );
  }

  // 26. FIREBASE
  if (normalized === 'firebase') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#FFCA28' }}>
        <path d="M3.9 18.1l8.1-15c.3-.5 1-.5 1.3 0l2 3.7-11.4 11.3zm16.2.2l-3.3-6.2-2.1-3.9-10.8 10.7c-.3.3-.3.8 0 1.1l7.6 4.7c.4.2.9.2 1.3 0l7.3-4.5c.3-.2.4-.6.2-.9z" />
      </svg>
    );
  }

  // 27. TAILWIND CSS / TAILWINDCSS
  if (normalized.includes('tailwind')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#06B6D4' }}>
        <path d="M12 3c-4.8 0-7.2 2.4-7.2 7.2 0 4.8 2.4 7.2 7.2 7.2 4.8 0 7.2-2.4 7.2-7.2C19.2 5.4 16.8 3 12 3zm0 11.6c-2.4 0-3.6-1.2-3.6-3.6 0-2.4 1.2-3.6 3.6-3.6 2.4 0 3.6 1.2 3.6 3.6 0 2.4-1.2 3.6-3.6 3.6z" />
      </svg>
    );
  }

  // 28. FLUTTER
  if (normalized === 'flutter') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#02569B' }}>
        <path d="M14.3 2.3L5 11.6l4.7 4.7 9.3-9.3-4.7-4.7zm-4.7 14L5 21.6h4.7l4.7-4.7-4.7-4.7z" />
      </svg>
    );
  }

  // 29. LARAVEL
  if (normalized === 'laravel') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#FF2D20' }}>
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm1 14H9v-2h4v2zm2-4H9V8h6v4z" />
      </svg>
    );
  }

  // 30. PHP
  if (normalized === 'php') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#777BB4' }}>
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-1 13H9v-2h2v2zm4-4h-4V8h4v3z" />
      </svg>
    );
  }

  // 31. WORDPRESS
  if (normalized === 'wordpress') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#21759B' }}>
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 1.5c4.7 0 8.5 3.8 8.5 8.5 0 1.4-.3 2.7-.9 3.9L15.3 6.9c.7-.3 1.5-.4 2.2-.4.4 0 .5.3.5.5s-.2.7-.4.9c-.3.3-.8.7-.8 1.4 0 .9.9 2.5 1.5 4.1l1.1-3.6c.1-.4.2-.7.2-.9 0-.4-.3-.6-.7-.6-.3 0-.4-.2-.4-.4s.2-.4.5-.4h2c.3 0 .5.2.5.4s-.2.4-.4.4c-.6.1-.8.4-.9.9L17.5 19c-1.4 1-3.2 1.5-5 1.5-1.5 0-3-.4-4.3-1.2l3.4-9.9c.2-.6.4-1.2.4-1.6 0-1-.7-1.8-1.8-1.8-.7 0-1.4.3-2 .7l-.2.1c-.2-.1-.3-.3-.3-.5s.2-.5.5-.5h2.1c.3 0 .5.2.5.4s-.2.4-.4.4c-.6.1-.8.4-.9.9L6.5 17.5C4.9 16 4 14.1 4 12c0-4.7 3.8-8.5 8-8.5z" />
      </svg>
    );
  }

  // 32. CLOUDFLARE
  if (normalized === 'cloudflare') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#F38020' }}>
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm3.5 14h-7c-1.1 0-2-.9-2-2s.9-2 2-2h7c1.1 0 2 .9 2 2s-.9 2-2 2z" />
      </svg>
    );
  }

  // 33. CLARITY / MICROSOFT CLARITY
  if (normalized.includes('clarity')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#0078D4' }}>
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14h-2v-6h2v6zm0-8h-2V6h2v2z" />
      </svg>
    );
  }

  // 34. HOTJAR
  if (normalized === 'hotjar') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#FF4C22' }}>
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm2 10.5c0 .83-.67 1.5-1.5 1.5S11 13.33 11 12.5V9h3v3.5z" />
      </svg>
    );
  }

  // 35. SHOPIFY
  if (normalized.includes('shopify')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#95BF47' }}>
        <path d="M16.8 3.5s-1.4.4-2.8 1.4c0 0-.2-1.3-1.4-1.9 0 0-1-.3-1.7-.1 0 0-3.3-2.4-5.3 1C5.6 3.9 3 10.7 2.2 13c-.8 2.3.6 2.4.6 2.4l8.3 1.2s1.4 5.3 3.6 4.9c2.2-.4 6.7-1.3 7.1-1.7.4-.4.8-1.5.8-2.6 0 0-1.7-8-5.8-13.7zm-2.4 2.8s-1-.3-1.8.4c.1-.8.6-1.5 1.2-1.8.4.3.6 1 .6 1.4z" />
      </svg>
    );
  }

  // 36. WOOCOMMERCE
  if (normalized.includes('woocommerce')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#96588A' }}>
        <path d="M2.5 5h19a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-19a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm3 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm6 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm6 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" />
      </svg>
    );
  }

  // 37. BIGCOMMERCE
  if (normalized.includes('bigcommerce')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#1B223C' }}>
        <path d="M4 4h16v16H4V4zm3 4v8h5.5c1.4 0 2.5-1.1 2.5-2.5 0-.8-.4-1.5-1-1.9.4-.4.6-1 .6-1.6 0-1.1-.9-2-2.1-2H7zm2.5 2H11c.3 0 .6.3.6.6s-.3.6-.6.6H9.5V10zm0 3.5H11.5c.4 0 .7.3.7.7s-.3.7-.7.7H9.5v-1.4z" />
      </svg>
    );
  }

  // 38. STRIPE
  if (normalized.includes('stripe')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#635BFF' }}>
        <path d="M13.9 8.6c0-.9-.7-1.4-1.9-1.4-1.6 0-3.6.7-5.1 1.6l-.8-2.9c1.7-.9 4.1-1.5 6.3-1.5 3.9 0 6.2 1.9 6.2 4.9 0 4.3-5.9 4.6-5.9 7 0 .9.9 1.3 2.1 1.3 1.9 0 4.2-.8 5.7-1.7l.8 2.9c-1.8 1.1-4.4 1.7-6.8 1.7-4.1 0-6.7-1.9-6.7-5 0-4.4 6.1-4.7 6.1-6.9z" />
      </svg>
    );
  }

  // 39. AWS / AMAZON WEB SERVICES
  if (normalized.includes('aws') || normalized.includes('amazon')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#FF9900' }}>
        <path d="M6.7 14.5c-1.9 0-3-.9-3-2.3 0-1.8 1.6-2.5 4.3-2.5h1.2v-.6c0-.9-.6-1.4-1.8-1.4-1.1 0-2.2.3-3.1.9l-.7-1.4C4.8 6.5 6.4 6 8 6c2.4 0 3.6 1.1 3.6 3.1v4.8H10v-1.1c-.8.8-1.9 1.7-3.3 1.7zm1.1-1.6c1.1 0 2.1-.6 2.6-1.4v-1.2H9.3c-1.7 0-2.6.4-2.6 1.3 0 .7.5 1.3 1.1 1.3zm6.5 1.6l-2.4-8h1.9l1.4 5.6 1.5-5.6h1.7l1.5 5.6 1.4-5.6h1.8l-2.4 8h-1.8l-1.4-5.4-1.4 5.4h-1.8zm-11.8 4.2c6.4 2.3 13.5 2.3 19.9-.1.4-.2.9.2.6.6-6 4.3-13.8 4.4-20.3.4-.4-.3-.5-.7-.2-.9z" />
      </svg>
    );
  }

  // 40. DOCKER
  if (normalized.includes('docker')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#2496ED' }}>
        <path d="M13 11.5h1.8v-1.8H13v1.8zm-2.4 0h1.8v-1.8h-1.8v1.8zm-2.4 0h1.8v-1.8H8.2v1.8zm-2.4 0H7.6v-1.8H5.8v1.8zm4.8-2.4h1.8V7.3h-1.8v1.8zm-2.4 0h1.8V7.3H8.2v1.8zm-2.4 0H7.6V7.3H5.8v1.8zm4.8-2.4h1.8V3.1h-1.8v1.8zM2.4 12.9c-.3.9.1 1.8 1.1 2.5C5.3 16.6 8.5 17 12 17c5 0 9-1.5 10.7-5.2.2-.4.1-.7-.3-.8-.3-.1-.7 0-.9.2-1.2 1.3-3.6 2.1-6.7 2.2V12h-1.5v1.2H1.8c.2-.1.4-.2.6-.3z" />
      </svg>
    );
  }

  // 41. MYSQL
  if (normalized.includes('mysql')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#4479A1' }}>
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm3.5 14.5c-1.3 0-2.3-.6-3.1-1.4-.7.8-1.7 1.4-3.1 1.4-1.8 0-3-1.1-3-2.7 0-1.9 1.6-3.1 4.5-3.1h1.5v-.5c0-.8-.5-1.3-1.5-1.3-1 0-1.9.3-2.6.8l-.5-1.2c.9-.6 2.1-1 3.5-1 2.3 0 3.3 1.1 3.3 2.9v4.2h-1.2v-1.1c.7.8 1.6 1.3 2.6 1.3 1.5 0 2.5-.9 2.5-2.2 0-1.4-1.1-2.2-3.1-2.5l-1.2-.2v-.8c0-.6.4-.9 1.1-.9.7 0 1.5.2 2.1.6l.5-1.2c-.8-.5-1.8-.8-2.9-.8-1.9 0-2.8.9-2.8 2.2v.7h1.4c1.2 0 1.9.4 1.9 1.2 0 .6-.4 1.1-1.3 1.1z" />
      </svg>
    );
  }

  // 42. ADOBE XD / ADOBE / ILLUSTRATOR / PHOTOSHOP
  if (
    normalized.includes('adobe') ||
    normalized.includes('illustrator') ||
    normalized.includes('photoshop')
  ) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#FF0000' }}>
        <path d="M14.5 3H22v18h-7.5L14.5 3zM2 3h7.5L14 21H9.5l-1.8-4.5H4.3L2.5 21H2V3zm4.5 4.5L4.8 13.5h3.4L6.5 7.5z" />
      </svg>
    );
  }

  // 43. FRAMER
  if (normalized.includes('framer')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#0055FF' }}>
        <path d="M4 2h16v7h-8l8 8H4V9h8L4 2z" />
      </svg>
    );
  }

  // 44. AHREFS
  if (normalized.includes('ahrefs')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#0066FF' }}>
        <path d="M12 2L2 22h5l5-10 5 10h5L12 2zm0 6l3.5 7h-7L12 8z" />
      </svg>
    );
  }

  // 45. SEMRUSH
  if (normalized.includes('semrush')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#FF642D' }}>
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm3.5 13.5l-3.5-3.5-3.5 3.5-1.5-1.5 3.5-3.5-3.5-3.5 1.5-1.5 3.5 3.5 3.5-3.5 1.5 1.5-3.5 3.5 3.5 3.5-1.5 1.5z" />
      </svg>
    );
  }

  // 46. C++ / C / CPP
  if (normalized === 'c++' || normalized === 'c' || normalized === 'cpp') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#00599C' }}>
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-1 14c-2.2 0-4-1.8-4-4s1.8-4 4-4c1.2 0 2.3.5 3 1.4l-1.5 1.1c-.4-.5-1-.8-1.5-.8-1.1 0-2 .9-2 2s.9 2 2 2c.6 0 1.1-.3 1.5-.8l1.5 1.1c-.7.9-1.8 1.4-3 1.4zm6-3.5h-1v1h-1v-1h-1v-1h1v-1h1v1h1v1zm3 0h-1v1h-1v-1h-1v-1h1v-1h1v1h1v1z" />
      </svg>
    );
  }

  // 47. RASPBERRY PI
  if (normalized.includes('raspberry')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#C51A4A' }}>
        <path d="M12 2c-1.1 0-2.1.5-2.8 1.3C8.4 2.5 7.4 2 6.3 2 4.5 2 3 3.5 3 5.3c0 1.3.8 2.5 2 3-1.2.6-2 1.8-2 3.2 0 2 1.6 3.6 3.6 3.6.4 0 .9-.1 1.3-.2C8.6 16.1 10.2 17 12 17s3.4-.9 4.1-2.1c.4.1.9.2 1.3.2 2 0 3.6-1.6 3.6-3.6 0-1.4-.8-2.6-2-3.2 1.2-.5 2-1.7 2-3 0-1.8-1.5-3.3-3.3-3.3-1.1 0-2.1.5-2.8 1.3C14.1 2.5 13.1 2 12 2z" />
      </svg>
    );
  }

  // 48. MQTT
  if (normalized.includes('mqtt')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#660066' }}>
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 3.3L19 9v6l-7 3.5L5 15V9l7-3.7z" />
      </svg>
    );
  }

  // Fallback: Custom stylized typography letter badge
  const displayLetters = name.substring(0, 2).toUpperCase();

  return (
    <div
      className="w-5 h-5 rounded flex items-center justify-center font-mono-z text-[0.55rem] font-bold tracking-wide select-none"
      style={{
        background: `${color}15`,
        color: color,
        border: `1px solid ${color}35`,
      }}
    >
      {displayLetters}
    </div>
  );
}
