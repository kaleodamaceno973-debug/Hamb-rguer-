// Interaction QA for Take a buey: node tools/interact.mjs [url]
import { createRequire } from 'module';
const require = createRequire((process.env.NODE_PATH || '').split(':')[0] + '/');
const { chromium, devices } = require('playwright');
const url = process.argv[2] || 'http://localhost:4180/';
const out = '/tmp/claude-0/tab';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ok = (c, m) => console.log((c ? '  ✓ ' : '  ✗ FAIL ') + m);
const errsOf = (p) => { const e = []; p.on('pageerror', (x) => e.push(x.message)); p.on('console', (m) => m.type() === 'error' && e.push(m.text())); return e; };

for (const [name, cfg] of [['DESKTOP', { viewport: { width: 1440, height: 900 } }], ['MOBILE', { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } }]]) {
  console.log(name);
  const ctx = await b.newContext({ ...cfg, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = errsOf(p);
  await p.goto(url); await p.waitForTimeout(5500);
  // StrictMode duplicates -> duplicated pin spacers
  const pins = await p.evaluate(() => document.querySelectorAll('.pin-spacer').length);
  ok(pins <= 3, 'pin-spacers: ' + pins + ' (no duplicated ScrollTriggers)');
  // add 2 products from the carta
  await p.evaluate(() => document.querySelector('#carta')?.scrollIntoView()); await p.waitForTimeout(1500);
  const addBtns = p.locator('#carta button:has-text("Añadir")');
  ok((await addBtns.count()) >= 8, 'carta has add buttons: ' + (await addBtns.count()));
  await addBtns.nth(5).click(); await p.waitForTimeout(800);   // Abando
  // product dialog may open; confirm add inside if present
  const dlg = p.locator('dialog[open]');
  if (await dlg.count()) { const confirm = dlg.locator('button:has-text("Añadir")').last(); if (await confirm.count()) { await confirm.click(); await p.waitForTimeout(600); } }
  if (await p.locator('dialog[open]').count()) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
  await addBtns.nth(0).click(); await p.waitForTimeout(800);   // Sarriko
  if (await p.locator('dialog[open]').count()) { const c2 = p.locator('dialog[open] button:has-text("Añadir")').last(); if (await c2.count()) { await c2.click(); await p.waitForTimeout(600); } }
  if (await p.locator('dialog[open]').count()) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
  const stored = await p.evaluate(() => Object.keys(localStorage).map((k) => k + '=' + localStorage.getItem(k).slice(0, 80)));
  ok(stored.length > 0, 'cart saved in localStorage ' + JSON.stringify(stored).slice(0, 160));
  // open cart
  await p.locator('button:has-text("Tu vagón"), button[aria-label*="vagón" i]').first().click(); await p.waitForTimeout(900);
  ok((await p.locator('dialog[open]').count()) === 1, 'cart drawer opens');
  await p.screenshot({ path: out + `/i-${name}-cart.png` });
  // submit empty -> validation
  await p.locator('#bilbao-checkout-form button[type=submit]').click(); await p.waitForTimeout(400);
  const errTxt = await p.locator('#bilbao-checkout-form').innerText();
  ok(/obligatori|introduce|válido|necesitamos/i.test(errTxt), 'empty form shows Spanish validation');
  await p.fill('#chk-name', 'Ane Etxebarria'); await p.fill('#chk-phone', '+34 611 222 333');
  await p.locator('#bilbao-checkout-form button[type=submit]').click(); await p.waitForTimeout(700);
  const link = p.locator('a:has-text("Abrir WhatsApp")');
  ok((await link.count()) === 1, 'WhatsApp link generated');
  if (await link.count()) {
    const href = await link.getAttribute('href');
    const msg = decodeURIComponent(href.split('text=')[1] || '');
    console.log('    ---- mensaje ----\n    ' + msg.replace(/\n/g, '\n    '));
    ok(href.startsWith('https://wa.me/34600000000?text='), 'uses demo number');
    ok(/Abando/.test(msg) && /Sarriko/.test(msg) && /26,40/.test(msg.replace(/ /g, ' ')), 'message has items and total 26,40 €');
  }
  await p.screenshot({ path: out + `/i-${name}-wa.png` });
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  ok((await p.locator('dialog[open]').count()) === 0, 'Esc closes cart');
  if (name === 'MOBILE') {
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(800);
    const burger = p.locator('button[aria-label*="menú" i]').first();
    await burger.click(); await p.waitForTimeout(800);
    await p.screenshot({ path: out + '/i-mob-menu.png' });
    const l = p.locator('[aria-label="Menú móvil"] a:has-text("Encuéntranos"), [aria-label="Menú móvil"] a:has-text("Encu")').first();
    if (await l.count()) { await l.click(); await p.waitForTimeout(2500); const t = await p.evaluate(() => document.querySelector('#encuentranos')?.getBoundingClientRect().top); ok(t !== undefined && Math.abs(t) < 120, 'mobile menu link scrolls to #encuentranos (top=' + Math.round(t) + ')'); } else ok(false, 'mobile menu link found');
  }
  const hs = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(hs <= 0, 'no horizontal scroll (' + hs + ')');
  ok(errs.length === 0, 'console clean ' + JSON.stringify(errs).slice(0, 300));
  await ctx.close();
}
{ console.log('REDUCED MOTION');
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage(); const errs = errsOf(p);
  await p.goto(url); await p.waitForTimeout(4000);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  ok(H > 3000, 'page renders (height ' + H + ')');
  await p.evaluate(() => document.querySelector('#carta')?.scrollIntoView()); await p.waitForTimeout(800);
  await p.screenshot({ path: out + '/i-reduced.png' });
  ok(errs.length === 0, 'console clean ' + JSON.stringify(errs).slice(0, 200)); await ctx.close(); }
{ console.log('NO WEBGL');
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const errs = errsOf(p);
  await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await p.goto(url); await p.waitForTimeout(5000);
  await p.screenshot({ path: out + '/i-nogl.png' });
  const H = await p.evaluate(() => document.documentElement.scrollHeight); ok(H > 3000, 'page renders without WebGL');
  ok(errs.length === 0, 'console clean ' + JSON.stringify(errs).slice(0, 200)); await p.close(); }
await b.close();
