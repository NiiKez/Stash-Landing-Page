import type { NextConfig } from 'next';

// Plain files for GitHub Pages. `trailingSlash` stays off, so /privacy becomes privacy.html.
const config: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  agentRules: false,
  turbopack: { root: import.meta.dirname },
};
export default config;
