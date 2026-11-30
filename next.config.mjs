// The old .html addresses still work: they forward to the new routes, query string included.
const PAGES = ['shop', 'about', 'faq', 'support', 'contact', 'admin', 'viewer']

const config = {
  devIndicators: false,
  // Dev server only: let phones on the local Wi-Fi (e.g. http://192.168.x.x:3231) load the dev scripts.
  // Without this, Next.js blocks them, React never starts, and the 3D and the shop stay empty.
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*'],
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: false },
      ...PAGES.map((page) => ({ source: `/${page}.html`, destination: `/${page}`, permanent: false })),
    ]
  },
}

export default config
