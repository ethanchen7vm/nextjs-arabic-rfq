import './light.css'
export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'ar' }]
}
export default async function Layout({ children, params }) {
  const { lang } = await params
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <body>{children}</body>
    </html>
  )
}
