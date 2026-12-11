import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const m=JSON.parse(readFileSync('dist/manifest.json','utf8'));
assert.equal(m.version,JSON.parse(readFileSync('package.json','utf8')).version);
assert.equal(m.manifest_version,3);assert.deepEqual(m.permissions,['sidePanel']);assert.deepEqual(m.host_permissions,['https://pokecatch-online.app/*']);
for(const p of [m.background.service_worker,m.side_panel.default_path,...m.content_scripts.flatMap(x=>x.js)])assert.ok(existsSync(`dist/${p}`),p);
assert.ok(!readFileSync('dist/content.js','utf8').includes('setItem'));
console.log('PASS: MV3 manifest, minimal permissions, required entrypoints, no direct save writes in content bundle');
