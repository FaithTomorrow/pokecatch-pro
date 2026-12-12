import {chromium} from '@playwright/test';
import {mkdtempSync,rmSync,mkdirSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
// Isolated profile and intercepted synthetic site; never touches an actual player profile.
const profile=mkdtempSync(join(tmpdir(),'pokecatch-smoke-'));
const extension=resolve('dist');
const context=await chromium.launchPersistentContext(profile,{channel:'chromium',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows',`--disable-extensions-except=${extension}`,`--load-extension=${extension}`]});
context.setDefaultTimeout(12000);
try{
 const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker');
 const id=new URL(worker.url()).host;
 const game=await context.newPage();
 await context.route('https://pokecatch-online.app/**',route=>route.fulfill({contentType:route.request().url().endsWith('.js')?'application/javascript':'text/html',body:route.request().url().endsWith('.js')?'/* synthetic resource marker */':'<!doctype html><html><head><script src="/bundle/app.221fb9ce33.js"></script></head><body>合成测试页面，无真实游戏账号</body></html>'}));
 await game.goto('https://pokecatch-online.app/');
 const save=JSON.parse(readFileSync('tests/fixtures/account-020.json','utf8'));
 Object.assign(save,{dex:{1:{shiny:false},6:{shiny:true},25:{shiny:false},150:{shiny:true}},wildN:123,money:24000,adv:{chapter:1,node:0,nodes:[{name:'合成测试地点'}],battle:{enemies:[{id:9,level:50}]}}});
 const packed=JSON.parse(readFileSync('tests/fixtures/account-020-compact.json','utf8'));
 const version=JSON.parse(readFileSync('package.json','utf8')).version;
 const shots=`docs/screenshots/v${version}`;
 await game.evaluate(save=>localStorage.setItem('gachamon-save-v1',JSON.stringify(save)),save);
 // Invoke the real extension content receiver via background, not a mock chrome object.
 const read=()=>worker.evaluate(async()=>{const [tab]=await chrome.tabs.query({url:'https://pokecatch-online.app/*'});return chrome.tabs.sendMessage(tab.id,{type:'POKECATCH_READ'});});
 const response=await read();assert.equal(response.ok,true);assert.equal(response.snapshot.asset,'app.221fb9ce33.js');assert.equal(response.snapshot.save.trainer.id,'synthetic-eggs-020');
 const before=await game.evaluate(()=>localStorage.getItem('gachamon-save-v1'));
 const panel=await context.newPage();const errors=[];panel.on('pageerror',e=>errors.push(e.message));
 await panel.setViewportSize({width:380,height:1320});
 await panel.goto(`chrome-extension://${id}/sidepanel.html`);

 const refresh=async()=>{await game.bringToFront();await panel.getByRole('button',{name:'刷新',exact:true}).evaluate(el=>el.click());};
 const navigate=async(group,name)=>{console.log('Page',group,name);await panel.getByRole('button',{name:group,exact:true}).click();if(name)await panel.getByRole('button',{name,exact:true}).click();};
 await refresh();await panel.locator('.connection').filter({hasText:'已连接'}).waitFor();await panel.locator('.mega-result').first().waitFor();
 await panel.evaluate(()=>{const tag=document.createElement('div');tag.textContent='合成测试数据 · 非真实账号';tag.style.cssText='padding:6px;background:#7467d9;color:white;font-size:10px;text-align:center';document.body.prepend(tag);});
 mkdirSync(shots,{recursive:true});
 await panel.setViewportSize({width:380,height:860});await panel.screenshot({path:shots+'/overview-light.png'});
 await panel.getByRole('button',{name:'切换主题'}).click();await panel.screenshot({path:shots+'/overview-dark.png'});
 await navigate('预测');await panel.locator('.mega-result').first().waitFor();await panel.screenshot({path:shots+'/mega-dark.png'});
 assert.equal(await panel.locator('.mega-result[open]').count(),0);
 await panel.locator('.mega-result summary').first().click();assert.equal(await panel.locator('.mega-result[open]').count(),1);
 await panel.getByRole('button',{name:'切换主题'}).click();await panel.screenshot({path:shots+'/mega-light.png'});
 await panel.getByLabel('搜索 Mega 石').fill('喷火龙');assert.equal(await panel.locator('.mega-result').count(),4);
 await panel.getByLabel('版本筛选').selectOption('shiny');assert.equal(await panel.locator('.mega-result').count(),2);
 await navigate('预测','孵蛋预测');await panel.getByText('等待服务器判定',{exact:true}).waitFor();assert.equal(await panel.locator('.result-source').count(),4);
 await panel.screenshot({path:shots+'/eggs-light.png'});await panel.getByRole('button',{name:'切换主题'}).click();await panel.screenshot({path:shots+'/eggs-dark.png'});
 await navigate('预测','野外闪光预测');assert.equal(await panel.locator('.scenario-number').count(),2);
 await navigate('队伍','智能配队');assert.ok(await panel.locator('.result-card').count()>0);
 await panel.screenshot({path:shots+'/team-dark.png'});
 await navigate('队伍','宝可梦培养');assert.equal(await panel.locator('.row-title').count(),6);
 await panel.getByLabel('持有位置').selectOption('team');assert.equal(await panel.locator('.row-title').count(),1);
 await panel.getByLabel('持有位置').selectOption('all');await panel.screenshot({path:shots+'/roster-dark.png'});
 await navigate('收集');await panel.getByLabel('搜索图鉴').fill('喷火龙');assert.equal(await panel.locator('.result-card').count(),1);
 await panel.locator('.result-card summary').click();await panel.getByRole('heading',{name:'获取地点'}).waitFor();
 await panel.getByRole('button',{name:'神兽收集',exact:true}).click();await panel.getByLabel('图鉴范围').selectOption('shiny');assert.equal(await panel.locator('.result-card').count(),1);
 await navigate('工具');await panel.getByText('24,000',{exact:true}).waitFor();
 await panel.setViewportSize({width:300,height:800});
 for(const [group,name]of [['总览',null],['预测','Mega 石预测'],['预测','孵蛋预测'],['预测','野外闪光预测'],['队伍','智能推图'],['队伍','智能配队'],['队伍','宝可梦培养'],['收集','图鉴收集'],['收集','神兽收集'],['工具','资源分析'],['工具','附加助手'],['工具','设置']]){
  await navigate(group,name);assert.equal(await panel.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'overflow '+name);
 }
 await navigate('工具','附加助手');await panel.getByRole('button',{name:'开启自动任务'}).waitFor();await panel.screenshot({path:shots+'/addons-narrow.png'});await navigate('总览');await panel.screenshot({path:shots+'/overview-narrow.png'});
 assert.equal(await game.evaluate(()=>localStorage.getItem('gachamon-save-v1')),before);
 // Compressed save must produce identical real content-script projections.
 await game.evaluate(s=>localStorage.setItem('gachamon-save-v1',JSON.stringify(s)),packed);
 const compactRead=await read();assert.equal(compactRead.snapshot.save.roster.format,'compact');
 assert.deepEqual(compactRead.snapshot.save.roster.mons,response.snapshot.save.roster.mons);
 assert.deepEqual(compactRead.snapshot.save.breeding,response.snapshot.save.breeding);
 await game.bringToFront();await panel.getByRole('button',{name:'刷新',exact:true}).evaluate(el=>el.click());
 await panel.locator('.connection').filter({hasText:'已连接'}).waitFor();
 await game.evaluate(s=>localStorage.setItem('gachamon-save-v1',JSON.stringify(s)),save);
 assert.equal(await game.evaluate(()=>localStorage.getItem('gachamon-save-v1')),before);
 await game.evaluate(()=>{document.querySelector('script').src='/bundle/app.future.js';});
 await game.bringToFront(); await panel.getByRole('button',{name:'刷新',exact:true}).evaluate(el=>el.click());await panel.getByText('兼容模式：存档数据可读，当前游戏规则尚未验证。').waitFor();
 await navigate('预测','孵蛋预测');
 await panel.getByRole('heading',{name:'培育屋存档数据'}).waitFor();
 assert.equal(await panel.locator('.result-source').count(),0);
 await navigate('队伍','宝可梦培养');assert.equal(await panel.locator('.row-title').count(),6);
 await navigate('工具','资源分析');await panel.getByText('24,000',{exact:true}).waitFor();
 await navigate('预测','Mega 石预测');assert.equal(await panel.locator('.mega-result').count(),0);
 await panel.getByRole('checkbox',{name:'按上次规则估算'}).check();await panel.locator('.mega-result').first().waitFor();
 await panel.getByRole('alert').filter({hasText:'旧规则估算'}).waitFor();
 await navigate('工具','附加助手');await panel.getByRole('heading',{name:'自动操作等待版本验证'}).waitFor();assert.equal(await panel.getByRole('button',{name:'开启自动任务'}).count(),0);
 await navigate('预测','Mega 石预测');await panel.getByRole('checkbox',{name:'按上次规则估算'}).uncheck();await panel.getByRole('heading',{name:'算法待验证；可开启旧规则估算'}).waitFor();assert.equal(await panel.locator('.mega-result').count(),0);
 await panel.screenshot({path:shots+'/compatibility-narrow.png'});
 await game.evaluate(()=>localStorage.removeItem('gachamon-save-v1'));
 assert.equal((await read()).ok,false);
 assert.deepEqual(errors,[]);
 console.log('PASS: 12-page navigation, collapsed details, collection/resources/type team/wild scenarios, real MV3 load, background/content messaging, synthetic save, worker prediction, filters, themes, 300px layout, unknown-version stop, missing save, no game mutation, no page errors, egg result precedence/pending, roster filters, compact save parity');
}finally{await context.close();assert.ok(resolve(profile).startsWith(resolve(tmpdir())+ (process.platform==='win32'?'\\':'/')));rmSync(profile,{recursive:true,force:true});}
