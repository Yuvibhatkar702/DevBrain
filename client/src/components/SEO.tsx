import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title: string;
  description?: string;
  keywords?: string;
  type?: string;
}

export function SEO({
  title,
  description = 'YuviStack - Your personal developer study platform. Track progress, manage notes, write code, and master software engineering.',
  keywords = 'yuvistack, yuvi stack, developer platform, coding, programming, learning, dashboard, react roadmap, dsa',
  type = 'website'
}: SEOProps) {
  const fullTitle = `${title} - YuviStack`;

  return (
    <Helmet>
      {/* Basic HTML Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />

      {/* Open Graph / Facebook / WhatsApp */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:site_name" content="YuviStack" />
      <meta property="og:image" content="https://yuvistack.pages.dev/og-image.png" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content="https://yuvistack.pages.dev/og-image.png" />
    </Helmet>
  );
}
