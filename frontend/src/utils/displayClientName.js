export function displayClientName(name, company) {
  const clean = (v) => typeof v === 'string' && v.trim() !== '' && v.trim() !== '---';
  if (clean(company)) return company.trim();
  if (clean(name)) return name.trim();
  return '-';
}
