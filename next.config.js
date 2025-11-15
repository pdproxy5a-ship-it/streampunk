/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['cheerio', 'axios'],
  },
  // Allow longer timeouts for crawling
  serverRuntimeConfig: {
    timeout: 30000,
  },
  // Enable static generation for better performance
  output: 'standalone',
}

module.exports = nextConfig