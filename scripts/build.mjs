import {build} from 'esbuild';
import {copyFileSync} from 'node:fs';
for(const name of ['background','content'])await build({entryPoints:[`src/${name}/index.ts`],outfile:`dist/${name}.js`,bundle:true,format:'iife',target:'chrome116',minify:true});
copyFileSync('manifest.json','dist/manifest.json');
for(const name of ['LICENSE','THIRD_PARTY_NOTICES.md','PRIVACY.md'])copyFileSync(name,`dist/${name}`);
