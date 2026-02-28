import fr from './fr';

const locales = { fr };
let locale = 'fr';

export const setLocale = (l) => {
  if (locales[l]) locale = l;
};

export const t = (key, vars) => {
  const parts = key.split('.');
  let cur = locales[locale];
  for (const p of parts) {
    if (!cur) break;
    cur = cur[p];
  }
  if (!cur) return key;
  if (!vars) return cur;
  return cur.replace(/\{\{(\w+)\}\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));
};

export default { t, setLocale };
