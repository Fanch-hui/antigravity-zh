export function isAppPath(pathname) {
  if (['/', '/index.html', '/history', '/settings', '/sidecars', '/customizations',
    '/customizations/bundles', '/customizations/installed', '/customizations/browse',
    '/feeds', '/multi', '/new-project', '/onboarding', '/artifact', '/s', '/chatski-connect',
    '/settings-standalone', '/terminal-standalone'].includes(pathname)) return true;
  return [
    /^\/(?:c|battle|sidecars|customizations\/sidecars)\/[^/]+\/?$/,
    /^\/view\/[^/]+(?:\/[^/]+)*\/?$/,
    /^\/sidecars\/triggers\/[^/]+\/?$/,
    /^\/customizations\/plugins\/[^/]+\/?$/,
    /^\/customizations\/marketplaces\/[^/]+\/(?:plugins|skills|bundles)\/[^/]+\/?$/,
    /^\/forked\/[^/]+\/[^/]+\/?$/,
  ].some(pattern => pattern.test(pathname));
}
