import {execFileSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const tracked=execFileSync('git',['ls-files','-z','--','dist'],{encoding:'utf8'}).split('\0').filter(Boolean).sort();
const actual=[];
function walk(dir){for(const e of readdirSync(dir,{withFileTypes:true})){const p=dir+'/'+e.name;if(e.isDirectory())walk(p);else actual.push(p);}}
walk('dist');
assert.ok(tracked.length,'dist must be committed so source ZIPs are installable');
assert.deepEqual(actual.sort(),tracked,'dist file set is stale; rebuild and git add -A dist');
execFileSync('git',['diff','--exit-code','--','dist'],{stdio:'inherit'});
console.log('PASS: committed dist matches the current build, including filenames');
