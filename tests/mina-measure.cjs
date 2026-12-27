'use strict';
// No browser, storage on disk or requests. Exercise the real save handler and consent loader.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
const home = read('index.html'), app = read('app.js');
const canonical = 'https://djnaoyaman.github.io/omochi-touch/';
assert.match(home, /<script defer src="\.\/mina-measure\.js"><\/script>[\s\S]*<\/head>/);
assert.equal(home.match(/mina-measure\.js/g)?.length, 1);
assert.equal(home.match(/src="analytics\.js/g)?.length, 1);
assert.match(home, /<details class="analytics-choice">[\s\S]*?<div data-mina-consent>/);
assert.match(home, /script-src 'self' https:\/\/www.youtube.com https:\/\/www.googletagmanager.com/);
assert.doesNotMatch(home, /<script>|\bgtag\s*\(|gtag\/js\?|G-Z6WH0VTYBB/);
assert.doesNotMatch(read('404.html'), /<script|gtag|analytics|data-mina-consent/i);
assert.ok(home.includes('rel="canonical" href="' + canonical + '"'));
assert.ok(read('robots.txt').includes('Sitemap: ' + canonical + 'sitemap.xml'));
assert.ok(read('sitemap.xml').includes('<loc>' + canonical + '</loc>'));
const legacy = 'omochi-touch-analytics-consent';
const consent = 'mina:consent:omochi_touch:v1';
const loader = new vm.Script(read('mina-measure.js'));
const bridge = new vm.Script(read('analytics.js'));
const exporter = new vm.Script(
  app.slice(app.indexOf('function emitAction('),app.indexOf('function tell(')) +
  app.slice(app.indexOf('const usesApplePhotos ='),app.indexOf('$("#shareImage").onclick'))
);
function node() {
  return {
    children:[], listeners:{},
    addEventListener(type, listener) { (this.listeners[type] ??= []).push(listener); },
    dispatchEvent(event) { for (const fn of this.listeners[event.type] || []) fn(event); },
    click(isTrusted=true) { this.dispatchEvent({type:'click',isTrusted}); },
    append(...items) { this.children.push(...items); },
    appendChild(item) { this.append(item); },
    setAttribute(k,v) { this[k]=v; },
    showModal() { this.open=true; },
    focus(){}, async decode(){}
  };
}
function fixture({url=canonical, previous='no', flags={}, nav={}, failStorage=false}={}) {
  const data=new Map([[legacy,previous],[consent,'granted']]);
  const localStorage={
    getItem(k){ if(failStorage) throw Error('storage blocked'); return data.get(k) ?? null; },
    setItem:(k,v)=>data.set(k,v), removeItem:k=>data.delete(k)
  };
  const nodes=new Map();
  function get(id) {
    if (!nodes.has(id)) nodes.set(id,node());
    return nodes.get(id);
  }
  const settings={...node(),open:true};
  const panel={...node(),closest:s=>s==='details' ? settings : null};
  const save={ok:true};
  const document={...node(),cookie:'',head:node(),getElementById:get,
    querySelector:s=>s==='[data-mina-consent]' ? panel : null,
    createElement:tag=>tag!=='canvas' ? node() : {
      getContext:()=>({scale(){}}), toBlob:callback=>callback(save.ok ? {} : null)
    }};
  const window={...node(),...flags};
  window.self=window.top=window;
  const context=vm.createContext({
    window,document,localStorage,sessionStorage:{getItem:()=>null},location:new URL(url),
    navigator:nav,URLSearchParams,URL:{createObjectURL:()=>'blob:secret',revokeObjectURL(){}},
    CustomEvent:class {constructor(type,{detail}){this.type=type;this.detail=detail;}},
    $:s=>get(s.slice(1)), brandImage:node(), state:{items:[{type:'text',text:'private',x:700}]},
    draw(){}, tell(){}
  });
  exporter.runInContext(context);
  bridge.runInContext(context);
  loader.runInContext(context);
  loader.runInContext(context);
  const events=()=> (window.dataLayer||[]).filter(c=>c[0]==='event');
  return {window,document,settings,panel,events,data,save,get};
}
for(const url of [canonical+'404.html','http://localhost/omochi-touch/','https://djnaoyaman.github.io/']) {
  assert.equal(fixture({url}).window.minaTrack,undefined);
}
for(const opts of [{url:canonical+'?preview=1'},{url:canonical+'?mina_internal=1'},
    {nav:{webdriver:true}},{nav:{globalPrivacyControl:true}},{flags:{'ga-disable-G-Z6WH0VTYBB':true}},
    {failStorage:true}]) {
  const f=fixture(opts);
  assert.equal(f.document.head.children.length,0);
  assert.equal(f.panel.children[1].children.find(c=>c?.type==='button').disabled,true);
}
assert.equal(fixture({previous:'yes'}).document.head.children.length,0,'old opt-in does not apply to this visit');
async function test() {
  const {document,window,panel,events,data,get,save}=fixture({url:canonical+'index.html?q=secret#private'});
  assert.equal(panel.children.length,2);
  const [toggle,details]=panel.children;
  const [yes,no]=details.children.filter(c=>c?.type==='button');
  const adult=details.children.find(c=>c?.children?.[0]?.type==='checkbox').children[0];
  const generate=async()=>{
    get('downloadDialog').open=false;
    await get('export').onclick();
    assert.equal(get('export').disabled,false);
    assert.equal(get('downloadDialog').open,save.ok);
  };
  await generate();
  toggle.click(); yes.click();
  assert.equal(yes.disabled,true);
  assert.match(yes.textContent,/停止を解除/);
  adult.checked=true;
  adult.dispatchEvent({type:'change'});
  yes.click(false);
  assert.equal(data.get(legacy),'no');
  assert.equal(document.head.children.length,0);
  assert.equal(events().length,0);
  yes.click();
  window.dispatchEvent({type:'pageshow'});
  assert.equal(document.head.children.length,1);
  assert.equal(events().length,1);
  assert.equal(events()[0][1],'page_view');
  const view=events()[0][2];
  assert.equal(view.site_id,'omochi_touch');
  assert.equal(view.site_category,'game');
  assert.equal(view.page_location,canonical);
  assert.equal(view.page_referrer,'');
  for(const name of ['page_view','photo_add','share','music_play','text_update','png_download_click']) {
    assert.equal(window.minaTrack(name,{text:'secret'}),false);
    document.dispatchEvent({type:'omochi-action',detail:{name,text:'private'}});
  }
  save.ok=false;
  await generate();
  assert.equal(events().length,1,'failed export is excluded');
  save.ok=true;
  await generate();
  assert.equal(events().length,2);
  assert.equal(events()[1][1],'export_generated');
  assert.deepEqual(Object.keys(events()[1][2]).sort(),Object.keys(view).sort());
  document.dispatchEvent({type:'omochi-action',detail:{name:'export_generated',item_count:7}});
  assert.equal(events().length,2,'ignore unrelated events outside the save handler');
  assert.doesNotMatch(JSON.stringify(events()), /private|secret|item_count|asset_id|blob:/);
  toggle.click(); no.click();
  assert.equal(data.get(legacy),'no');
  assert.equal(data.get(consent),'denied');
  await generate();
  assert.equal(events().length,2,'no sent events after withdrawal');
  console.log('PASS one public URL, prior opt-out, adult confirmation, single view, successful PNG only, withdrawal');
}
test().catch(e=>{console.error(e);process.exitCode=1;});
