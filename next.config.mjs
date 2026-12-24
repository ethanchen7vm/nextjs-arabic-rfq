const basePath = '/nextjs-arabic-rfq'
export default {
  output: 'export',
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  experimental: { cpus: 2 },
  devIndicators: false,
}
