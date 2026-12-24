import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync, mkdirSync, existsSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
const online = process.argv.includes('--online')
const capture = process.argv.includes('--capture')
const temporary = mkdtempSync(join(tmpdir(), 'vm-check-'))
const shots = []
const name = 'nextjs-arabic-rfq'
const passed = []
let base = (process.env.PREVIEW_ORIGIN || 'https://ethanchen7vm.github.io') + '/' + name + '/'
const problems = new Set()
let child, browser
const test = (result, message) => {
  assert.ok(result, message)
  passed.push(message)
}
try {
  if (!online) {
    child = spawn(process.execPath, ['serve.mjs'], {
      env: { ...process.env, PORT: '0', DEMO_DB: join(temporary, 'check.sqlite') },
      stdio: ['ignore', 'pipe', 'inherit'],
    })
    base = await Promise.race([
      once(child.stdout, 'data').then(([x]) => String(x).trim()),
      once(child, 'exit').then(() => {
        throw Error('Preview unavailable')
      }),
    ])
  }
  const systemBrowser =
    process.env.CHROME_PATH ||
    [
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
      'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
      '/usr/bin/chromium',
      '/usr/bin/google-chrome',
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ].find((x) => existsSync(x))
  browser = await chromium.launch({ executablePath: systemBrowser, headless: true })
  const context = await browser.newContext({
    locale: 'en-US',
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    acceptDownloads: true,
  })
  const page = await context.newPage()
  page.setDefaultTimeout(online ? 30000 : 6500)
  // Cold loads on Pages may wait for multiple bundles. Keep action assertions independent.
  if (online) page.setDefaultNavigationTimeout(120000)
  page.on('pageerror', (error) => problems.add(error.message))
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().endsWith('/api'))
      problems.add(res.status() + ' ' + res.url())
  })
  const $ = (s) => page.locator(s)
  const click = (s) => $(s).click()
  const fill = (s, v) => $(s).fill(v)
  const txt = async (s) => (await $(s).innerText()).trim()
  const wait = async (s, part) =>
    page.waitForFunction(
      ([selector, text]) => document.querySelector(selector)?.textContent.includes(text),
      [s, part],
    )
  const visit = async (path = '') => {
    const response = await page.goto(base + path, { waitUntil: 'load' })
    assert.ok(response.ok(), String(response.status()) + ' ' + response.url())
    await $('h1').first().waitFor()
    await ready()
  }
  async function ready() {
    await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    })
  }
  const viewport = async (width, height = width < 600 ? 844 : 900) => {
    await page.setViewportSize({ width, height })
    await ready()
  }
  const fit = async () => {
    const spill = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    assert.equal(
      spill,
      0,
      'Unexpected horizontal overflow at ' + page.viewportSize().width + 'px ' + page.url(),
    )
  }
  const shot = async (label) => {
    await ready()
    if (!capture) return
    mkdirSync('evidence', { recursive: true })
    await page.screenshot({
      path: 'evidence/' + label + '.png',
      fullPage: !(await $('dialog[open]').count()),
      animations: 'disabled',
      caret: 'hide',
    })
    shots.push(label)
  }
  const widths = [320, 360, 390, 430, 768, 1024, 1440]
  async function layout(label) {
    for (const w of widths) {
      await viewport(w)
      await fit()
    }
    test(true, label + ' · no page overflow at ' + widths.join(', ') + ' CSS px')
  }
  await visit('en/')
  await shot('overview')
  assert.equal(
    await $('[data-study]').getAttribute('href'),
    'https://ethanchen7vm.github.io/ethanchen7vm/nextjs-arabic-rfq/',
  )
  for (const lang of ['en', 'ar']) {
    await visit(lang + '/products/ln-240/')
    await page.reload()
    await $('details').first().click()
    await layout(lang + ' product route after reload')
    test((await txt('main')).includes('LN-240'), 'Product code visible on ' + lang + ' deep link')
    assert.equal(await $('html').getAttribute('dir'), lang === 'ar' ? 'rtl' : 'ltr')
    assert.equal(await $('link[hreflang]').count(), 2)
    if (lang === 'ar') await shot('product')
    await click('.cta')
    await page.waitForURL('**/' + lang + '/inquiry/')
    await layout(lang + ' inquiry')
  }
  for (const w of [390, 1440]) {
    await viewport(w)
    for (const baseline of [true, false]) {
      await visit('en/inquiry/' + (baseline ? '?baseline=1' : ''))
      await $('form .cta:enabled').waitFor()
      await click('form button[type=button]')
      await fill('[name=qty]', '0')
      await fill('[name=email]', 'studio@example.invalid')
      await click('form .cta')
      await $('form [role=alert]').waitFor()
      if (!baseline && w === 1440) await shot('invalid')
      await fill('[name=qty]', '12')
      assert.equal(await $('form [role=alert]').count(), 0)
      if (!baseline && w === 1440) await shot('draft')
      await click('#switch')
      await page.waitForURL('**/ar/inquiry/**')
      await $('form .cta:enabled').waitFor()
      test(
        (await $('[name=qty]').inputValue()) === (baseline ? '' : '12'),
        'Switch with draft · ' + (baseline ? 'loss reproduced' : 'units restored') + ' at ' + w,
      )
      await click('form .cta')
      await $(baseline ? 'form [role=alert]' : 'form [role=status]').waitFor()
      if (!baseline) assert.match(await txt('[role=status]'), /12/)
      await fit()
      if (w === 1440) await shot(baseline ? 'before' : 'after')
      if (w === 390 && !baseline) await shot('mobile')
    }
  }

  await page.reload()
  await $('form .cta:enabled').waitFor()
  assert.equal(await $('[name=qty]').inputValue(), '12')
  assert.equal(await $('[name=email]').inputValue(), 'studio@example.invalid')
  await click('form button[type=button]')
  await page.reload()
  await $('form .cta:enabled').waitFor()
  test(
    (await $('[name=qty]').inputValue()) === '' && (await $('[name=email]').inputValue()) === '',
    'Draft survives a refresh until Clear removes both values',
  )

  const expectedLocale = (await $('html').getAttribute('lang')) === 'ar' ? 'ar/' : ''
  assert.equal(
    await $('[data-study]').getAttribute('href'),
    'https://ethanchen7vm.github.io/ethanchen7vm/' + expectedLocale + name + '/',
  )
  assert.equal(
    await $('[data-repo]').getAttribute('href'),
    'https://github.com/ethanchen7vm/' + name,
  )
  await fit()

  assert.deepEqual([...problems], [])
  const report = {
    project: name,
    mode: online ? 'published preview' : 'local build',
    browser: 'Chromium ' + browser.version(),
    node: process.version,
    checks: passed,
  }
  if (capture && !online)
    writeFileSync(
      'evidence/checks.json',
      JSON.stringify({ ...report, captures: shots }, null, 2) + '\n',
    )
  console.log(JSON.stringify(report, null, 2))
} finally {
  await browser?.close()
  if (child && child.exitCode === null) {
    const closed = once(child, 'exit')
    child.kill()
    await closed
  }
  rmSync(temporary, { recursive: true, force: true })
}
