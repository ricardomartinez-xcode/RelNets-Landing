
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), 'utf8');

test('public shell is mounted globally', () => {
  const layout = read('app/layout.tsx');
  assert.match(layout, /PublicShell/);
  assert.match(layout, /<PublicShell>/);
});

test('public navigation exposes the public portal and sales contact', () => {
  const shell = read('components/public/PublicShell.tsx');
  for (const source of [shell, read('components/public/PublicNav.tsx')]) {
    assert.ok(source.includes('href="/cuenta"'));
    assert.ok(!source.includes('app.relnets.com'));
  }
  assert.ok(shell.includes('mailto:sales@relnets.com'));
  assert.doesNotMatch(shell, /relead\.com\.mx/i);
  assert.doesNotMatch(shell, /builder/i);
});

test('interactive solutions and project configurator expose accessible controls without invented prices', () => {
  const explorer = read('components/interactive/ServiceExplorer.tsx');
  const configurator = read('components/interactive/QuoteBuilder.tsx');
  assert.match(explorer, /role=\"tablist\"/);
  assert.match(explorer, /ArrowRight/);
  assert.match(explorer, /Asistentes IA/);
  assert.match(configurator, /aria-pressed/);
  assert.match(configurator, /Solicitar propuesta formal/);
  assert.match(configurator, /No se calcula un precio automático/);
  assert.doesNotMatch(configurator, /range:\s*\[/);
});

test('home keeps internal infrastructure out of public copy', () => {
  const home = read('app/page.tsx');
  assert.doesNotMatch(home, /builder\.relead\.com\.mx/i);
  assert.doesNotMatch(home, /dataplane/i);
  assert.doesNotMatch(home, /10\.250\.0\.6/);
});

test('install supports desktop, CLI and PWA mobile routes', () => {
  const install = read('app/install/InstallExperience.tsx');
  assert.match(install, /Windows/);
  assert.match(install, /Linux/);
  assert.match(install, /CLI/);
  assert.match(install, /PWA/);
  assert.match(install, /perfil VPN/);
});

test('responsive public shell and landing contracts exist', () => {
  const shellCss = read('components/public/PublicShell.module.css');
  const pageCss = read('app/page.module.css');
  assert.ok(shellCss.includes('@media(max-width:640px)'));
  assert.ok(pageCss.includes('@media(max-width:1000px)'));
  assert.ok(pageCss.includes('@media(max-width:720px)'));
});

test('canonical public routes still exist', () => {
  for (const path of ['app/page.tsx','app/install/page.tsx','app/FAQs/page.tsx','app/privacy/page.tsx','app/terms/page.tsx']) {
    assert.equal(existsSync(join(root, path)), true, `${path} must exist`);
  }
});


test('system dark mode applies the same global surface tokens unless light is explicit', () => {
  const globals = read('app/globals.css');
  assert.match(globals, /:root \{/);
  assert.match(globals, /color-scheme: dark/);
  assert.match(globals, /:root\[data-theme='light'\]/);
  assert.match(globals, /--surface: #10153A/i);
  assert.match(globals, /--surface-subtle: #0D1232/i);
  assert.match(globals, /--text: #F8F8FF/i);
  assert.match(globals, /--accent: #5476FF/i);
  assert.match(globals, /--success: #22C55E/i);
  assert.match(globals, /--warning: #FFB020/i);
});

test('brand symbol, site palette and install icons follow the supplied cyan-blue-violet identity', () => {
  const symbol = read('public/relnets-mark.svg');
  const globals = read('app/globals.css');
  const manifest = JSON.parse(read('public/manifest.webmanifest'));
  assert.match(symbol, /#00C9F5/i);
  assert.match(symbol, /#007BFF/i);
  assert.match(symbol, /#253CF5/i);
  assert.match(symbol, /#A329F5/i);
  assert.match(globals, /--brand-gradient/);
  assert.match(globals, /--app-bg: #080B28/i);
  assert.ok(manifest.icons.some((icon) => icon.src === '/relnet-icon-512.png'));
  assert.ok(manifest.icons.some((icon) => icon.purpose === 'maskable'));
  assert.equal(manifest.name, 'RelNets');
});
