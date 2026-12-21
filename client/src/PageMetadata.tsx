import { useLocation } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

export const origin = 'https://yuvistack.pages.dev';
export const publicPages = {
  '/': {
    title: 'YuviStack | Study Planner, AI Notes & Flashcards for Students',
    description: 'Organize your syllabus, turn lecture PDFs into notes and flashcards, plan revision and practise coding. Try the YuviStack study workspace free for 6 days.',
  },
  '/try-code': {
    title: 'Online Compiler for Python, Java, C, C++ & JavaScript | YuviStack',
    description: 'Write and run Python, Java, C, C++ and JavaScript online. Edit sample programs, add standard input and check the output without signing in.',
  },
};

export function PageMetadata() {
  const path = useLocation().pathname;
  const { isAuthenticated } = useAuth();
  if ((path !== '/' && path !== '/try-code') || (path === '/' && isAuthenticated)) {
    return <meta name="robots" content="noindex"/>;
  }
  const { title, description } = publicPages[path];
  const url = origin + path;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', name: 'YuviStack', alternateName: 'Yuvi Stack', url: origin + '/' },
      { '@type': 'WebApplication', name: path === '/' ? 'YuviStack' : 'YuviStack Code Lab',
        url, description, applicationCategory: 'EducationalApplication', operatingSystem: 'Web',
        image: origin + '/og-image.png' },
    ],
  };
  return <>
    <title>{title}</title>
    <link rel="canonical" href={url}/>
    <meta name="description" content={description}/>
    <meta property="og:type" content="website"/>
    <meta property="og:site_name" content="YuviStack"/>
    <meta property="og:url" content={url}/>
    <meta property="og:title" content={title}/>
    <meta property="og:description" content={description}/>
    <meta property="og:image" content={origin + '/og-image.png'}/>
    <meta name="twitter:card" content="summary_large_image"/>
    <meta name="twitter:title" content={title}/>
    <meta name="twitter:description" content={description}/>
    <meta name="twitter:image" content={origin + '/og-image.png'}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}/>
  </>;
}
