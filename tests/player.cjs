'use strict';

// Teste de integração opcional. Rode com node tests/player.cjs e Playwright disponível.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const base = path.resolve(__dirname, '../skills/pulso-criativo');
const { bundled } = require(path.join(base,'scripts/modelos.cjs'));
const cases = [
  ...bundled.map(id=>({asset:'modelos/'+id, flags:[], sound:true})),
  { asset: 'produto', flags: [], sound: true },
  { asset: 'produto', flags: ['--silent'] },
  { asset: 'editorial', flags: [] },
  { asset: 'editorial', flags: ['--post'] }
];
const devices = [
  { width: 1440, height: 900, touch: false },
  { width: 390, height: 844, touch: true }
];
let dir, browser;
before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pulso-player-'));
  for (const item of cases) {
    const dest = path.join(dir, item.asset + item.flags.join(''));
    execFileSync(process.execPath, [
      path.join(base, 'scripts/pulso.cjs'), 'preview', path.join(base, 'assets', item.asset), dest, ...item.flags
    ], { cwd: dir, timeout: 30000 });
    item.url = pathToFileURL(path.join(dest, 'index.html')).href;
    item.project = JSON.parse(fs.readFileSync(path.join(dest, 'editavel/projeto.json'), 'utf8'));
    assert.equal(fs.existsSync(path.join(dest, 'efeitos.wav')), !!item.sound);
  }
  browser = await chromium.launch({ executablePath: process.env.PULSO_CHROME || undefined, headless: true });
});
after(async () => {
  try { await browser?.close(); }
  finally { if (dir) fs.rmSync(dir, { recursive: true, force: true }); }
});

async function drag(page, touch, direction) {
  const canvas = page.locator('#art');
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  const y = box.y + box.height / 2;
  const x = i => box.x + box.width * (0.5 + direction * (i - 4) / 16);
  if (!touch) {
    await page.mouse.move(x(0), y);
    await page.mouse.down();
    await page.mouse.move(x(8), y, { steps: 8 });
    return page.mouse.up();
  }
  const session = await page.context().newCDPSession(page);
  try {
    for (let i = 0; i <= 8; i++) {
      await session.send('Input.dispatchTouchEvent', {
        type: i ? 'touchMove' : 'touchStart', touchPoints: [{ x: x(i), y }]
      });
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } finally { await session.detach(); }
}

async function layout(page, p) {
  const art = await page.locator('#art').boundingBox();
  assert.ok(art.width >= 240 && Math.abs(art.height - art.width * p.height / p.width) < 1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 1, 'Prévia ultrapassou a tela em ' + overflow + ' px');
  assert.equal(await page.locator('#caption').textContent(), p.caption);
  assert.equal(await page.locator('#title').textContent(), p.title);
  assert.equal(await page.locator('#brand').textContent(), p.brand.name);
  const guide = page.locator('#guide');
  await guide.click();
  assert.equal(await guide.getAttribute('aria-pressed'), 'true');
  const limits = await page.locator('#limits').boundingBox();
  const [top, right, bottom, left] = p.safe;
  const ratio = art.width / p.width;
  const current = await page.locator('#art').boundingBox();
  assert.ok(Math.abs(limits.x - current.x - left * ratio) < 1);
  assert.ok(Math.abs(limits.y - current.y - top * ratio) < 1);
  assert.ok(Math.abs(limits.width - (p.width - left - right) * ratio) < 1);
  assert.ok(Math.abs(limits.height - (p.height - top - bottom) * ratio) < 1);
  await guide.click();
  assert.equal(await page.locator('#limits').isVisible(), false);
  await page.locator('#copy').click();
  assert.equal(await page.evaluate(() => window.copied), p.caption);
}

const position = async page => Number(await page.locator('#seek').inputValue());
async function reel(page, p, sound, touch) {
  const click = loc => touch ? loc.tap() : loc.click();
  const play = page.locator('#play');
  const seek = page.locator('#seek');
  assert.equal(await position(page), Math.round(p.cover * p.fps));
  assert.equal(await page.locator('#sound').textContent(), sound ? 'Só efeitos' : 'Sem áudio');
  assert.equal(await page.evaluate(() => window.qaAudio.length), sound ? 1 : 0);
  if (touch) await click(page.locator('#art'));
  else if (!sound) {
    // O foco estava em Copiar. Espaço deve preservar a ação nativa de um botão focado.
    await page.locator('#copy').blur();
    await page.keyboard.press('Space');
  }
  else await click(play);
  await page.waitForFunction(() => +document.querySelector('#seek').value >= 3 &&
    (!window.qaAudio.length || (!window.qaAudio[0].paused && window.qaAudio[0].currentTime > 0.05)));
  assert.equal(await play.textContent(), 'Pausar');
  assert.ok(await position(page) < Math.round(p.cover * p.fps));
  await click(play);
  assert.equal(await play.textContent(), 'Reproduzir');
  if (sound) {
    const audio = await page.evaluate(() => {
      const a = window.qaAudio[0];
      return [a.duration, a.paused, a.currentTime, a.error, a.src.startsWith('data:audio/wav;base64,')];
    });
    assert.deepEqual([audio[0], audio[1], audio[3], audio[4]], [p.duration, true, null, true]);
    assert.ok(Math.abs(audio[2] - (await position(page)) / p.fps) < 0.5);
  }

  const chapters = page.locator('#chapters button');
  assert.equal(await chapters.count(), p.chapters.length);
  await chapters.first().click();
  assert.equal(await position(page), 0);
  assert.ok(await page.locator('#prev').isDisabled());
  await page.locator('#next').click();
  assert.equal(await position(page), Math.round(p.chapters[1].at * p.fps));
  assert.equal(await chapters.nth(1).getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('ArrowRight');
  await page.locator('#prev').click();
  assert.equal(await position(page), Math.round(p.chapters[1].at * p.fps));
  await page.locator('#prev').click();
  assert.equal(await position(page), 0);
  await page.keyboard.press('ArrowRight');
  assert.equal(await position(page), 1);

  const hot = page.locator('#hot');
  await click(hot);
  assert.equal(await hot.getAttribute('aria-pressed'), 'true');
  assert.ok(p.hotspots.length >= (p.id === 'velo' ? 2 : 1));
  for (const [index, h] of p.hotspots.entries()) {
    const from = Math.ceil(h.from * p.fps);
    if (index > 0) await page.waitForFunction(frame =>
      +document.querySelector('#seek').value === frame && document.querySelector('#play').textContent === 'Reproduzir', from,
      {timeout: 3000 + (h.from-p.hotspots[index-1].seek)*1000});
    assert.equal(await position(page), from);
    const hit = page.getByRole('button', { name: h.label, exact: true });
    await hit.scrollIntoViewIfNeeded();
    const rect = await hit.boundingBox();
    const canvas = await page.locator('#art').boundingBox();
    assert.ok(Math.abs(rect.x - canvas.x - h.x * canvas.width) < 1);
    assert.ok(Math.abs(rect.y - canvas.y - h.y * canvas.height) < 1);
    await click(hit);
    await page.waitForFunction(frame => +document.querySelector('#seek').value > frame, Math.round(h.seek * p.fps));
    assert.equal(await play.textContent(), 'Pausar');
    assert.equal(await hit.isVisible(), false);
    if (index === p.hotspots.length - 1) await click(play);
  }
  await click(hot);
  assert.equal(await hot.getAttribute('aria-pressed'), 'false');
  await seek.press('End');
  assert.ok(await page.locator('#next').isDisabled());
  assert.equal(await play.textContent(), 'Rever');
  await click(play);
  await page.waitForFunction(() => +document.querySelector('#seek').value >= 2);
  assert.ok(await position(page) < p.fps * 2);
  await click(play);
}

async function slides(page, p, touch) {
  assert.equal(await page.locator('#play').isVisible(), false);
  assert.equal(await page.locator('#hot').isVisible(), false);
  assert.equal(await page.locator('#controls').isVisible(), p.format === 'carousel');
  assert.equal(await page.evaluate(() => window.qaAudio.length), 0);
  if (p.format === 'post') return;
  assert.ok(await page.locator('#prev').isDisabled());
  const art = page.locator('#art');
  const first = await art.screenshot();
  await drag(page, touch, -1);
  assert.equal(await position(page), 1);
  assert.equal(await page.locator('#pos').textContent(), '2 / ' + p.slides.length);
  assert.ok(!first.equals(await art.screenshot()), 'O segundo slide repete o primeiro');
  await drag(page, touch, 1);
  assert.equal(await position(page), 0);
  for (let i = 1; i < p.slides.length; i++) {
    await page.keyboard.press('ArrowRight');
    assert.equal(await position(page), i);
    assert.equal(await page.locator('#chapters [aria-pressed="true"]').textContent(), p.slides[i].label);
  }
  assert.ok(await page.locator('#next').isDisabled());
  await page.keyboard.press('ArrowRight');
  assert.equal(await position(page), p.slides.length - 1);
  await page.keyboard.press('ArrowLeft');
  assert.equal(await position(page), p.slides.length - 2);
  await page.locator('#chapters button').first().click();
  assert.equal(await position(page), 0);
}

for (const { width, height, touch } of devices) {
  for (const item of cases) {
    test([width + '×' + height, item.asset, ...item.flags].join(' '), { timeout: 45000 }, async t => {
      const context = await browser.newContext({
        viewport: { width, height }, hasTouch: touch, isMobile: touch, offline: true, serviceWorkers: 'block'
      });
      t.after(() => context.close());
      const errors = [];
      await context.route('**/*', route => {
        const url = route.request().url();
        if (url === item.url || url.startsWith('data:')) return route.continue();
        errors.push('Recurso externo bloqueado em ' + new URL(url).protocol);
        return route.abort();
      });
      const page = await context.newPage();
      page.setDefaultTimeout(5000);
      page.on('pageerror', err => errors.push(err.message));
      page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
      await page.addInitScript(() => {
        // Observar o áudio nativo sem simular a reprodução ou alterar o volume.
        window.qaAudio = [];
        window.Audio = new Proxy(Audio, {
          construct(target, args) {
            const a = Reflect.construct(target, args);
            window.qaAudio.push(a);
            return a;
          }
        });
        // Não substituir a área de transferência de quem executa o teste.
        Object.defineProperty(navigator, 'clipboard', { value: {
          async writeText(text) { window.copied = text; }
        } });
      });
      await page.goto(item.url);
      const p = item.project;
      const total = await page.evaluate(async () => (await window.pronto).total);
      assert.equal(total, p.format === 'post' ? 1 : p.slides?.length || p.fps * p.duration);
      await layout(page, p);
      if (p.format === 'reel') await reel(page, p, item.sound, touch);
      else await slides(page, p, touch);
      assert.equal(await page.locator('#error').textContent(), '');
      assert.deepEqual(errors, []);
    });
  }
}
