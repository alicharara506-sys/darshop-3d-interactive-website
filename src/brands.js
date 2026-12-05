// The brands DAR Building Materials sells (list from the shop, 2026-12-05).
// logo: file in /public/brands, taken from each brand's own website (null = no official logo found
// yet, so the site shows the name instead). color: the brand's main colour, for small accents.
// The same list is in the database (cloudflare/db/dar-structure.sql and
// supabase/migrations/20261205000009_brands.sql); the admin panel can edit it there.
export const BRAND_LIST = [
  { id: 'total', name: 'TOTAL', color: '#0b7480', logo: '/brands/total.webp', partner: true },
  { id: 'jadever', name: 'Jadever', color: '#1f7a37', logo: '/brands/jadever.webp', partner: true },
  { id: 'meakida', name: 'Meakida', color: '#2f6b5c', logo: '/brands/meakida.webp' },
  { id: 'mg', name: 'MG', color: '#15171a', logo: null },
  { id: 'cat', name: 'CAT', color: '#ffcd11', logo: '/brands/cat.webp' },
  { id: '777', name: '777', color: '#15171a', logo: null },
  { id: 'strong-arm', name: 'Strong Arm', color: '#15171a', logo: null },
  { id: 'first', name: 'First', color: '#15171a', logo: null },
  { id: 'grohe', name: 'GROHE', color: '#004a94', logo: '/brands/grohe.svg' },
  { id: 'vinus', name: 'VINUS', color: '#15171a', logo: null },
  { id: 'siena', name: 'Siena', color: '#1f2124', logo: '/brands/siena.webp' },
  { id: 'cielo', name: 'Cielo', color: '#1d1d1b', logo: '/brands/cielo.svg' },
  { id: 'espania', name: 'ESPANIA', color: '#15171a', logo: null },
  { id: 'konnice', name: 'KONNICE', color: '#cc151d', logo: '/brands/konnice.webp' },
  { id: 'chint', name: 'CHINT', color: '#1e50e6', logo: '/brands/chint.webp' },
  { id: 'starsat', name: 'STARSAT', color: '#ed1c2e', logo: '/brands/starsat.webp' },
  { id: 'build-master', name: 'Build Master', color: '#e96656', logo: '/brands/build-master.webp' },
  { id: 'stronghold', name: 'Stronghold', color: '#15171a', logo: null },
  { id: 'meggo', name: 'MEGGO', color: '#15171a', logo: null },
  { id: 'ff', name: 'FF', color: '#15171a', logo: '/brands/ff.webp' },
  { id: 'conan', name: 'Conan', color: '#fe9e1b', logo: '/brands/conan.webp' },
  { id: '3m', name: '3M', color: '#ff0000', logo: '/brands/3m.svg' },
  { id: 'deutsch-color', name: 'Deutsch Color', color: '#f5c400', logo: '/brands/deutsch-color.svg' },
  { id: 'hadco', name: 'HADCO', color: '#0f2b38', logo: '/brands/hadco.webp' },
  { id: 'vimar', name: 'VIMAR', color: '#15171a', logo: '/brands/vimar.svg' },
];

export const BRANDS = Object.fromEntries(BRAND_LIST.map(b => [b.id, b]));
// Products whose brand is not in the list yet (e.g. added in the admin panel) still show a name.
export const brandName = id => BRANDS[id]?.name || String(id || '').toUpperCase();
