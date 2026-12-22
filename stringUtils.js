export const capitalize = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');

export const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const truncate = (s, maxLen = 50) =>
  s && s.length > maxLen ? s.slice(0, maxLen).trimEnd() + '...' : String(s || '');
