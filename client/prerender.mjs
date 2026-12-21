import { createServer } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';

const shell = await readFile('dist/index.html', 'utf8');
const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const { AuthContext } = await vite.ssrLoadModule('/src/contexts/AuthContext.tsx');
  const { PageMetadata, origin, publicPages } = await vite.ssrLoadModule('/src/PageMetadata.tsx');
  const pages = { '/': 'LandingPage', '/try-code': 'lab/CodeLabPage' };
  for (const [path, page] of Object.entries(pages)) {
    const { default: Component } = await vite.ssrLoadModule('/src/pages/' + page + '.tsx');
    const render = child => renderToStaticMarkup(h(StaticRouter, { location: path },
      h(AuthContext.Provider, { value: { isAuthenticated: false } }, h(child))));
    const head = render(PageMetadata).replace(/<(title|meta|link|script)\b/g, '<$1 data-prerender');
    const html = shell.replace('<title>YuviStack</title>', () => head)
      .replace('<div id="root"></div>', () => '<div id="root">' + render(Component) + '</div>');
    if (!html.includes('<h1') || !html.includes('rel="canonical"')) throw Error('Missing public HTML for ' + path);
    await writeFile(path === '/' ? 'dist/index.html' : 'dist/try-code.html', html);
  }
  const urls = Object.keys(publicPages).map(path => '  <url><loc>' + origin + path + '</loc></url>');
  await writeFile('dist/sitemap.xml', ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>'].join('\n'));

  // Only known application routes should receive the SPA. Pages serves 404.html for other requests.
  const router = await readFile('src/router.tsx', 'utf8');
  const paths = [...router.matchAll(/<Route path="([^"]+)"/g)].map(match => '/' + match[1].replace(/^\//, ''));
  const rewrites = paths.filter(path => path !== '/*' && !Object.hasOwn(publicPages, path))
    .map(path => path + ' /workspace.html 200');
  await writeFile('dist/_redirects', rewrites.join('\n') + '\n');
  await writeFile('dist/workspace.html', shell.replace('<title>YuviStack</title>', '<meta data-prerender name="robots" content="noindex">'));
} finally {
  await vite.close();
}
