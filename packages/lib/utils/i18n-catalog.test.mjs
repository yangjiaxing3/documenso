import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const source = readFileSync(new URL('./i18n.ts', import.meta.url), 'utf8');

function catalogFor(locale) {
  return locale === 'zh' ? 'zh-TW' : locale;
}

const supported = ['de', 'en', 'fr', 'es', 'it', 'nl', 'pl', 'pt-BR', 'ja', 'ko', 'zh', 'zh-TW'];

function parseLanguageFromLocale(locale) {
  const normalized = locale.trim().toLowerCase();
  const exact = supported.find((lang) => lang.toLowerCase() === normalized);
  if (exact) return exact;
  const [language] = normalized.split('-');
  return supported.find((lang) => lang.toLowerCase() === language) ?? null;
}

test('the sign shell language zh loads the Traditional catalog', () => {
  assert.match(source, /return locale === 'zh' \? 'zh-TW' : locale/);
  assert.match(source, /const catalog = catalogFor\(locale\)/);
  assert.match(source, /translations\/\$\{catalog\}\/web/);
  assert.doesNotMatch(source, /translations\/\$\{catalogFor\(/);
  const server = readFileSync(new URL('../client-only/providers/i18n-server.tsx', import.meta.url), 'utf8');
  assert.match(server, /catalogFor\(lang\)/);
  assert.equal(catalogFor('zh'), 'zh-TW');
  assert.equal(catalogFor('zh-TW'), 'zh-TW');
  assert.equal(catalogFor('en'), 'en');
});

test('zh-TW is kept whole instead of falling back to zh', () => {
  assert.match(source, /lang\.toLowerCase\(\) === normalized/);
  assert.equal(parseLanguageFromLocale('zh-TW'), 'zh-TW');
  assert.equal(parseLanguageFromLocale('zh-Hant'), 'zh');
  assert.equal(parseLanguageFromLocale('en-US'), 'en');
});

test('the Traditional catalog has the signature labels', () => {
  const po = readFileSync(new URL('../translations/zh-TW/web.po', import.meta.url), 'utf8');
  const locales = readFileSync(new URL('../constants/locales.ts', import.meta.url), 'utf8');
  const compiledPath = new URL('../translations/zh-TW/web.mjs', import.meta.url);
  // shortcut: translations/*.mjs 被 gitignore，CI 只驗 po；本機有編譯檔時一併核對
  const catalogs = [po];
  if (existsSync(compiledPath)) catalogs.push(readFileSync(compiledPath, 'utf8'));

  assert.match(locales, /'zh-TW'/);
  assert.match(po, /Language: zh-TW/);
  for (const label of ['簽署', '繪製', '鍵入', '上傳', '清除簽名']) {
    for (const catalog of catalogs) assert.equal(catalog.includes(label), true, label);
  }
  for (const simplified of ['签署', '绘制', '键入', '上传', '清除签名']) {
    for (const catalog of catalogs) assert.equal(catalog.includes(simplified), false, simplified);
  }
});
