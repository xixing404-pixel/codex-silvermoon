/* Run with Node.js and Playwright. Uses an isolated browser context. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const file = name => path.join(__dirname,name);
const prefix = 'codex-theme-v1:';
const preset = mode => fs.readFileSync(file(mode+'.txt'),'utf8').trim();
const decode = s => JSON.parse(s.slice(prefix.length));

async function run() {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:1366,height:900},offline:true});
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
    const el = id => page.locator('#'+id);
    const raw = () => el('raw').inputValue();
    const paste = async s => { await el('raw').fill(s); await el('load').click(); };
    const upload = async input => {
      await el('file').setInputFiles(input);
      await page.waitForFunction(() => !document.querySelector('#open').disabled);
    };
    await page.goto(pathToFileURL(file('editor.html')).href);
    assert.equal(await raw(),preset('dark'));
    assert.equal(await el('inkRatio').innerText(),'14.78∶1');
    if (process.env.SCREENSHOT) await page.screenshot({path:process.env.SCREENSHOT,fullPage:true});
    for (const mode of ['light','dark']) {
      await el('preset').selectOption(mode);
      assert.equal(await raw(),preset(mode));
      await el('undo').click();
      await upload(file(mode+'.txt'));
      assert.equal(await raw(),preset(mode));
      await paste('\uFEFF  '+preset(mode)+'\n');
      assert.equal(await raw(),preset(mode));
    }
    console.log('OK presets, files, BOM, text, undo');
    const custom = decode(preset('light'));
    custom.theme.accentSource = 'system';
    custom.theme.fonts.code = 'Example';
    custom.extension = { enabled:true, label:'<img onerror=alert(1)>' };
    await paste(JSON.stringify(custom));
    assert.deepEqual(decode(await raw()),custom);
    for (const k of ['surface','ink','accent','diffAdded','diffRemoved','skill']) {
      const color = '#4123AB';
      await el(k).fill(color.toLowerCase());
      const expected = ['surface','ink','accent'].includes(k) ? custom.theme : custom.theme.semanticColors;
      expected[k] = color;
      if (k==='accent') custom.theme.accentSource = 'custom';
      assert.deepEqual(decode(await raw()),custom);
      assert.equal(await el(k+'Hex').inputValue(),color);
    }
    assert.equal(await page.locator('img').count(),0);
    assert.equal(await page.locator('output.warn').count(),5);
    assert.equal(await el('preview').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(65, 35, 171)');
    const dim = await raw();
    await el('fix').click();
    const fixed = await raw();
    assert.equal(decode(fixed).theme.surface,custom.theme.surface);
    assert.equal(await page.locator('output.warn').count(),0);
    await el('undo').click();
    assert.equal(await raw(),dim);
    await el('redo').click();
    assert.equal(await raw(),fixed);
    await el('undo').click();
    await el('accentHex').fill('abc');
    assert(await el('download').isDisabled());
    await el('accentHex').press('Escape');
    assert.equal(await el('accentHex').inputValue(),'#4123AB');
    await el('accentHex').fill('abcdef');
    custom.theme.accent = '#ABCDEF';
    assert.deepEqual(decode(await raw()),custom);
    const download = page.waitForEvent('download');
    await el('download').click();
    const saved = await download;
    assert.equal(saved.suggestedFilename(),'silvermoon-light.txt');
    assert.equal(fs.readFileSync(await saved.path(),'utf8'),await raw());
    await el('preset').selectOption('dark');
    await upload(await saved.path());
    assert.deepEqual(decode(await raw()),custom);
    console.log('OK six colors, HEX, contrast, custom fields, actual download/re-import');
    const before = await raw();
    for (const bad of ['{','null','codex-theme-v2:{}','{"variant":"dark"}',
      before.replace('"light"','"unknown"'),before.replace('#ABCDEF','red')]) {
      await paste(bad);
      assert.match(await el('status').innerText(),/导入失败/);
      for (const id of ['copy','download','surface','undo','preset','open']) assert(await el(id).isDisabled());
      assert.equal(await el('accent').inputValue(),'#abcdef');
      await el('cancel').click();
      assert.equal(await raw(),before);
    }
    for (const buffer of [Buffer.from('{}'),Buffer.alloc(262145)]) {
      await upload({name:'broken.json',mimeType:'application/json',buffer});
      assert.equal(await raw(),before);
      assert.match(await el('status').innerText(),/失败|256/);
    }
    custom.codeThemeId = "future-id";
    await paste(prefix + encodeURIComponent(JSON.stringify(custom)));
    assert.deepEqual(decode(await raw()), custom);
    assert(await el('compat').evaluate(e=>e.classList.contains('warn')));
    await el('clean').click();
    const clean = decode(await raw());
    assert.equal(clean.extension,undefined);
    assert.equal(clean.theme.fonts.code,null);
    assert.equal(clean.theme.accent,custom.theme.accent);
    assert.equal(clean.variant,'light');
    assert.equal(await el('compat').evaluate(e=>e.classList.contains('warn')),false);
    await el('undo').click();
    assert.deepEqual(decode(await raw()),custom);
    await paste(prefix+'%XX');
    assert(await el('clean').isDisabled());
    await el('cancel').click();
    const old = decode(preset('dark'));
    old.theme.codeThemeId = old.codeThemeId;
    delete old.codeThemeId;
    await paste(JSON.stringify(old));
    assert.equal(await raw(),preset('dark'));
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
    await el('copy').click();
    assert(await el('raw').evaluate(e=>e.selectionStart===0 && e.selectionEnd===e.value.length));
    console.log('OK invalid imports, pending edits, legacy ID and copy fallback');
    for (const width of [320,390,768,820,1440]) {
      await page.setViewportSize({width,height:830});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width);
    }
    await page.reload();
    assert.equal(await raw(),preset('dark'));
    assert.deepEqual(errors,[]);
    console.log('OK responsive layouts, offline reload, no network or page errors');
  } finally { await browser.close(); }
}
run().catch(err=>{ console.error(err); process.exitCode=1; });

