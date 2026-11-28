import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const root = process.cwd();
const read = (path) => readFileSync(join(root, path), 'utf8');
test('landing is positioned around commercial digital solutions', () => {
 const home=read('app/page.tsx');
 for (const phrase of ['Sitios web profesionales','Citas y reservaciones','Automatización de procesos','Sistemas administrativos','Chatbots y asistentes IA','Diseño digital']) assert.ok(home.includes(phrase), phrase);
 assert.match(home,/negocio/); assert.match(home,/Solicitar una cotización/);
});
test('commercial landing has a clear process, example cards and contact path', () => {
 const home=read('app/page.tsx'); const shell=read('components/public/PublicShell.tsx');
 assert.match(home,/Te escuchamos/); assert.match(home,/Desarrollamos y validamos/); assert.match(home,/Representaciones conceptuales/);
 assert.match(home,/sales@relnets\.com/); assert.match(shell,/Soluciones digitales/); assert.match(shell,/mailto:sales@relnets\.com/);
});
test('brand metadata and legal pages use RelNets domain and identity', () => {
 const layout=read('app/layout.tsx'); const privacy=read('app/privacy/page.tsx'); const terms=read('app/terms/page.tsx');
 assert.match(layout,/Soluciones digitales para negocios/); assert.match(layout,/https:\/\/relnets\.com/);
 for(const source of [privacy,terms]) { assert.match(source,/RelNets/); assert.doesNotMatch(source,/ReLead|relead\.com\.mx/i); }
});
test('advertising is reserved discreetly and remains feature-flagged', () => {
 const home=read('app/page.tsx'); const slot=read('components/monetization/PublicAdSlot.tsx');
 assert.match(home,/CONTENIDO Y RECURSOS/); assert.match(home,/PublicAdSlot/); assert.match(slot,/monetizationEnabled\(\)/);
});
test('existing app portal remains linked without being presented as a commercial service', () => {
 const shell=read('components/public/PublicShell.tsx'); assert.match(shell,/https:\/\/app\.relnets\.com/);
});
test('existing install route and manifest remain available', () => {
 assert.equal(existsSync(join(root,'app/install/page.tsx')),true);
 const manifest=JSON.parse(read('public/manifest.webmanifest')); assert.equal(manifest.name,'RelNets');
});
test('public FAQs describe digital services and remove legacy infrastructure builder links', () => {
 const faq=read('app/FAQs/page.tsx');
 for (const phrase of ['sitios web profesionales','sistemas de citas','automatizaciones','sistemas administrativos','chatbots y asistentes de ia']) assert.ok(faq.toLowerCase().includes(phrase), phrase);
 assert.doesNotMatch(faq,/builder\.relead\.com\.mx|RelNet by ReLead/i);
 assert.match(faq,/sales@relnets\.com/);
});
test('Vercel Node runtime is pinned to the configured major version', () => {
 const manifest=JSON.parse(read('package.json'));
 assert.equal(manifest.engines.node,'24.x');
});
