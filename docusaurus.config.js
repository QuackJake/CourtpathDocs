// Site settings: name, contact details, header links.
const SUPPORT_PHONE = '(801) 797-3119';
const SUPPORT_EMAIL = 'support@courtpath.com';

module.exports = {
  title: 'Courtpath Help',
  tagline: 'Guides and fixes for e-filing with Courtpath',
  url: 'https://quackjake.github.io',
  baseUrl: '/CourtpathDocs/',
  onBrokenLinks: 'warn',
  onBrokenAnchors: 'warn',
  markdown: {
    format: 'detect', // plain Markdown, so characters like < and { are safe
    hooks: {onBrokenMarkdownLinks: 'warn', onBrokenMarkdownImages: 'warn'},
  },
  presets: [
    ['classic', {
      docs: {routeBasePath: '/', sidebarPath: './sidebars.js'},
      blog: false,
      theme: {customCss: './src/css/custom.css'},
    }],
  ],
  themes: [
    [require.resolve('@easyops-cn/docusaurus-search-local'), {
      hashed: true,
      indexBlog: false,
      docsRouteBasePath: '/',
      highlightSearchTermsOnTargetPage: true,
      searchResultLimits: 10,
    }],
  ],
  themeConfig: {
    colorMode: {respectPrefersColorScheme: true},
    navbar: {
      title: 'Courtpath Help',
      items: [
        {href: `tel:+1${SUPPORT_PHONE.replace(/\D/g, '')}`, label: SUPPORT_PHONE, position: 'right'},
        {href: `mailto:${SUPPORT_EMAIL}`, label: SUPPORT_EMAIL, position: 'right'},
        {href: 'https://www.courtpath.com', label: 'courtpath.com', position: 'right'},
      ],
    },
    footer: {copyright: `© ${new Date().getFullYear()} Courtpath`},
  },
};
