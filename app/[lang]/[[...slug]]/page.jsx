import Page from '../../studio'
export function generateStaticParams() {
  return [{ slug: [] }, { slug: ['products', 'ln-240'] }, { slug: ['inquiry'] }]
}
export async function generateMetadata({ params }) {
  const { lang, slug = [] } = await params
  const path = slug.length ? slug.join('/') + '/' : ''
  const url = (l) => (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/' + l + '/' + path
  return {
    metadataBase: new URL(process.env.DEMO_ORIGIN || 'https://ethanchen7vm.github.io'),
    title:
      (lang === 'ar'
        ? ['نور للمكاتب', 'وحدة إنارة LN-240', 'طلب عرض سعر LN-240']
        : ['Office lighting', 'Track light LN-240', 'Request a quote LN-240'])[
        slug.length === 0 ? 0 : slug.length === 2 ? 1 : 2
      ] + ' | LUMA',
    robots: { index: false },
    alternates: { canonical: url(lang), languages: { en: url('en'), ar: url('ar') } },
  }
}
export default async function Route({ params }) {
  let { lang, slug = [] } = await params
  return <Page ar={lang === 'ar'} view={slug[0] || 'home'} />
}
