'use client'
import { useState, useEffect } from 'react'
export default function Page({ ar, view }) {
  const t = (e, a) => (ar ? a : e),
    home = view === 'home',
    form = view === 'inquiry'
  const link = (slug, flip = false) =>
    (process.env.NEXT_PUBLIC_BASE_PATH || '') +
    '/' +
    ((flip ? !ar : ar) ? 'ar' : 'en') +
    '/' +
    { products: 'products/ln-240/', inquiry: 'inquiry/', home: '' }[slug] +
    (baseline ? '?baseline=1' : '')
  const [baseline, B] = useState(false)
  const [ready, A] = useState(false)
  const [qty, Q] = useState(''),
    [mail, M] = useState(''),
    [error, E] = useState(false),
    [sent, S] = useState(false),
    [copy, K] = useState('')
  useEffect(() => {
    let before = new URLSearchParams(location.search).get('baseline') === '1'
    B(before)
    if (form && !before) {
      Q(sessionStorage.getItem('luma.units') || '')
      M(sessionStorage.getItem('luma.demoEmail') || '')
    }
    A(true)
  }, [form])
  const product = <bdi dir="ltr">LN-240</bdi>
  return (
    <>
      <header>
        <a href={link('home')} className="brand">
          <bdi dir="ltr">
            LUMA<span>°</span>
          </bdi>
        </a>
        <a href={link('products')}>{t('Lighting', 'الإضاءة')}</a>
        <a id="switch" href={link(view, true)}>
          {t('العربية', 'English')}
        </a>
      </header>
      {baseline && <p role="note">Before · Switching language clears the form</p>}
      <main>
        <div className="room" role="img" aria-label={t('Track light study', 'تصميم وحدة إنارة')}>
          <div className="rail"></div>
          <div className="lamp"></div>
          <div className="beam"></div>
          <span dir="ltr">01　 /　 LN-240</span>
        </div>
        <section>
          <small>{t('ARCHITECTURAL LIGHTING', 'الإضاءة المعمارية')}</small>
          <h1>
            {home
              ? t('Light for places of work.', 'ضوء لمساحات العمل.')
              : form
                ? t('Project inquiry', 'استفسار عن مشروع')
                : t('Linea track light', 'وحدة إنارة خطية')}
          </h1>
          <p>
            {home
              ? t(
                  'Directional lighting for shared studios, galleries and meeting rooms.',
                  'إضاءة موجّهة للاستوديوهات والمعارض وغرف الاجتماعات.',
                )
              : t(
                  'Suspended linear fixture for office interiors.',
                  'وحدة إضاءة خطية معلّقة للمكاتب.',
                )}
          </p>
          <div className="spec">
            {product}
            <bdi dir="ltr">24W</bdi>
            <bdi dir="ltr">4000K</bdi>
          </div>
          {form ? (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                let bad = !/^[1-9]\d{0,3}$/.test(qty) || !e.target.email.validity.valid
                E(bad)
                S(!bad)
              }}
            >
              <label>
                {t('Units', 'الكمية')}
                <input
                  name="qty"
                  inputMode="numeric"
                  dir="ltr"
                  value={qty}
                  onChange={(e) => {
                    Q(e.target.value)
                    E(false)
                    if (!baseline) sessionStorage.setItem('luma.units', e.target.value)
                    S(false)
                  }}
                />
              </label>
              <label>
                {t('Demo email', 'بريد تجريبي')}
                <input
                  name="email"
                  type="email"
                  autoComplete="off"
                  required
                  placeholder="studio@example.invalid"
                  dir="ltr"
                  value={mail}
                  onChange={(e) => {
                    M(e.target.value)
                    E(false)
                    if (!baseline) sessionStorage.setItem('luma.demoEmail', e.target.value)
                    S(false)
                  }}
                />
              </label>
              {error && (
                <p role="alert">
                  {t(
                    'Enter 1–9999 units and a valid sample email.',
                    'أدخل كمية بين 1 و9999 وبريدًا تجريبيًا صالحًا.',
                  )}
                </p>
              )}
              <button disabled={!ready} className="cta">
                {t('Preview locally', 'معاينة محلية')}
              </button>
              {sent && (
                <p role="status">
                  {product} × {qty} ·{' '}
                  {t('Preview only. Nothing sent.', 'معاينة فقط. لم يتم الإرسال.')}
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  sessionStorage.removeItem('luma.units')
                  sessionStorage.removeItem('luma.demoEmail')
                  Q('')
                  M('')
                  S(false)
                  E(false)
                }}
              >
                {t('Clear', 'مسح')}
              </button>
            </form>
          ) : (
            <>
              <a className="cta" href={link(home ? 'products' : 'inquiry')}>
                {home ? t('View product', 'عرض المنتج') : t('Request a quote', 'طلب عرض سعر')}　
                {t('→', '←')}
              </a>
              {!home && (
                <>
                  <button
                    id="copy"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(location.href)
                        K(t('Copied', 'تم النسخ'))
                      } catch {
                        K(location.href)
                      }
                    }}
                  >
                    {copy || t('Copy link', 'نسخ الرابط')}
                  </button>
                  <details>
                    <summary>{t('Where can I use it?', 'أين يمكن استخدامها؟')}</summary>
                    {t('Indoor work areas.', 'في أماكن العمل الداخلية.')}
                  </details>
                  <details>
                    <summary>
                      {t('What is the colour temperature?', 'ما درجة حرارة اللون؟')}
                    </summary>
                    <bdi>4000K</bdi>
                  </details>
                </>
              )}
            </>
          )}
        </section>
      </main>
      <footer>
        {t(
          'Fictional studio · Sample data stays in this tab · Use sample data only',
          'استوديو افتراضي · عرض محلي · استخدم بيانات تجريبية فقط',
        )}
        <nav className="case-notes" aria-label={t('Project links', 'روابط المشروع')}>
          <a
            data-study
            href={
              ar
                ? 'https://ethanchen7vm.github.io/ethanchen7vm/ar/nextjs-arabic-rfq/'
                : 'https://ethanchen7vm.github.io/ethanchen7vm/nextjs-arabic-rfq/'
            }
          >
            {t('Walkthrough', 'شرح الخطوات')} ↗
          </a>
          <a data-repo href="https://github.com/ethanchen7vm/nextjs-arabic-rfq">
            {t('Code and tests', 'الشيفرة والاختبارات')} ↗
          </a>
        </nav>
      </footer>
    </>
  )
}
