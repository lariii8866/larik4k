const vm = require('node:vm'), fs = require('node:fs'), assert = require('node:assert/strict');
let selection, played, notice, registered=0, settings=0, tick, videos=[], calls=[], listeners={}, buttons=[], requests=[], store={};
const target={length:1,find:()=>({length:0}),append:()=>{}};
const Lampa={Noty:{show:s=>notice=s},Select:{show:s=>selection=s,close:()=>{}},Player:{play:x=>played=x},Controller:{toggle:()=>{}},Storage:{get:(k)=>store[k]||''},SettingsApi:{addComponent:()=>registered++,addParam:spec=>{settings++;assert.notEqual(spec.param.values,undefined);}},Listener:{follow:(key,cb)=>listeners[key]=cb}};
function XHR(){requests.push(this);this.open=(method,url)=>{this.method=method;this.url=url;};this.setRequestHeader=(key,value)=>{};this.send=body=>{this.body=body;calls.push(this.url);};}
const context={window:{Lampa,appready:true,$:x=>x.startsWith('<')?{html:x,on:(ev,cb)=>buttons.push(cb)}:{eq:()=>target}},URL,XMLHttpRequest:XHR,console,document:{querySelectorAll:()=>videos},setInterval:fn=>{tick=fn;return 1},clearInterval:()=>{}};
const source=fs.readFileSync(require('node:path').join(__dirname,'larik4k.js'),'utf8');
vm.runInNewContext(source,context);vm.runInNewContext(source,context);
const choose=(i)=>selection.onSelect(selection.items[i]);
const respond=(data,status=200)=>{let r=requests.at(-1);r.status=status;r.responseText=JSON.stringify(data);r.onload();};
assert.equal(registered,1);assert.equal(settings,3);
buttons[0]();choose(4);assert.match(played.url,/2160-hevc/);
videos=[{src:played.url,videoWidth:3840,videoHeight:2160,paused:false}];tick();assert.match(notice,/3840×2160/);
buttons[0]();store.larik4k_stream_url='javascript:alert(1)';choose(2);assert.match(notice,/HTTP/);
buttons[0]();store.larik4k_stream_url='https://example.com/movie.m3u8';choose(2);assert.equal(played.url,store.larik4k_stream_url);
buttons[0]();choose(0);assert.equal(selection.items.length,6);assert.match(selection.items[1].subtitle,/6 видео/);choose(0);assert.equal(selection.items.length,23);
let requestsBefore=requests.length;
choose(0);
assert.equal(requests.length,requestsBefore,'Open catalog must work without API');
assert.equal(selection.items.length,6);
assert.match(selection.items[0].title,/Смотреть.*4K/);assert.match(selection.items[1].title,/4K.*VP9.*2160p/);
assert.match(selection.items[3].title,/Full HD.*VP9.*1080p/);
choose(0);assert.match(played.url,/Big_Buck_Bunny_4K\.webm\.2160p\.vp9\.webm$/);
buttons[0]();choose(0);choose(1);assert.equal(selection.items.length,7);
assert.match(selection.items[5].title,/Glass Half/);choose(5);assert.match(selection.items[1].title,/4K.*3840×2160/);
buttons[0]();choose(0);choose(4);assert.equal(selection.items.length,4);assert.match(selection.items[2].title,/серия 3/);choose(2);assert.match(selection.items[0].title,/Full HD/);
buttons[0]();choose(0);choose(5);assert.equal(selection.items.length,2);choose(0);assert.match(selection.items[1].title,/HD.*720p/);
assert.equal(requests.length,requestsBefore);
store.larik4k_catalog_url='https://example.com/catalog.json';
buttons[0]();choose(1);
const entries=[{title:'Test <img>',year:2020,tmdb_id:10,streams:[
 {url:'https://example.com/1080.mp4',width:1920,height:1080,codec:'AVC'},
 {url:'https://example.com/avc.mp4',width:3840,height:2160,codec:'AVC'},
 {url:'https://example.com/hevc.mp4',width:3840,height:2160,codec:'HEVC'},
 {url:'http://example.com/no.mp4',width:3840,height:2160,codec:'HEVC'},
 {url:'https://example.com/huge.mp4',width:3840,height:2160,codec:'HEVC',bitrate:99000000}
]}];
respond({entries});assert.match(selection.items[0].title,/&lt;img&gt;/);choose(0);
assert.equal(selection.items.length,5);assert.match(selection.items[0].title,/Смотреть.*4K/);assert.match(selection.items[0].subtitle,/HEVC/);choose(0);assert.match(played.url,/hevc.mp4/);
buttons[0]();choose(7);assert.equal(played.subtitles.length,2);assert.equal(played.subtitles[0].language,'ru');assert.equal(played.subtitles[1].language,'en');
buttons[0]();choose(1);
respond({entries:[{title:'Language test',streams:[
 {url:'https://example.com/ru1080.mp4',width:1920,height:1080,codec:'AVC',language:'rus'},
 {url:'https://example.com/en4k.mp4',width:3840,height:2160,codec:'HEVC',language:'eng',original:true,subtitles:[{url:'https://example.com/ru.srt',language:'ru'},{url:'https://example.com/en.srt',language:'en'},{url:'javascript:alert(1)',language:'en'}]},
 {url:'https://example.com/en720.mp4',width:1280,height:720,codec:'AVC',language:'en'}
]}]});choose(0);
assert.match(selection.items[0].title,/Смотреть.*4K/);
assert.match(selection.items[1].title,/русской озвучкой.*Full HD/);
choose(0);assert.match(played.url,/en4k/);assert.equal(played.subtitles.length,2);
buttons[0]();choose(1);respond({entries:[{title:'Same tier',streams:[
 {url:'https://example.com/en.mp4',width:1920,height:1080,codec:'HEVC',language:'en'},
 {url:'https://example.com/ru.mp4',width:1920,height:1080,codec:'AVC',language:'ru'}
]}]});choose(0);choose(0);assert.match(played.url,/ru.mp4/);
const holder={find:(sel)=>({length:0,first:()=>({length:sel==='.buttons--container'?0:1,append:()=>{}})})};
listeners.full({type:'complite',data:{movie:{title:'Синтел', release_date:'2010-01-01'}},object:{activity:{render:()=>holder}}});
buttons.at(-1)();choose(1);assert.equal(selection.items.length,1);assert.match(selection.items[0].title,/Sintel/);choose(0);choose(0);assert.equal(played.subtitles.length,2);assert.match(played.subtitles[0].url,/lang=ru/);
buttons[0]();choose(1);requests.at(-1).ontimeout();assert.match(notice,/Время ожидания/);
buttons[0]();choose(1);respond({},500);assert.match(notice,/HTTP 500/);assert.match(selection.title,/0.5.1/);
// Two catalogs load concurrently; matching titles combine into one quality list.
store.larik4k_catalog_url='https://example.com/a.json | https://example.com/b.json';
buttons[0]();choose(1);
let a=requests.at(-2), b=requests.at(-1);
function send(r,data){r.status=200;r.responseText=JSON.stringify(data);r.onload();}
send(b,{entries:[{title:'Merged',year:2024,tmdb_id:77,streams:[{url:'https://example.com/merged4k.mp4',width:3840,height:2160,codec:'HEVC'}]}]});
send(a,{entries:[{title:'Merged',year:2024,tmdb_id:77,streams:[{url:'https://example.com/merged1080.mp4',width:1920,height:1080,codec:'AVC',language:'ru'}]}]});
assert.equal(selection.items.length,2);choose(0);assert.match(selection.items[0].title,/4K/);assert.match(selection.items[1].title,/русской озвучкой/);
choose(0);assert.match(played.url,/merged4k/);
buttons[0]();choose(1);a=requests.at(-2);b=requests.at(-1);
a.ontimeout();send(b,{entries:[{title:'Still available',year:2024,streams:[{url:'https://example.com/ok.mp4',width:1920,height:1080}]}]});
assert.match(selection.items[0].title,/Still available/);assert.match(notice,/1 из 2/);
// Local card match remains available even if external catalogs fail.
buttons.at(-1)();choose(0);a=requests.at(-2);b=requests.at(-1);a.ontimeout();b.ontimeout();
assert.match(selection.items[0].title,/Sintel/);
console.log('PASS: initialization, settings, test playback, dimension readout, URL validation, open catalog, quality ordering, HEVC priority, 8K/bitrate filtering, escaping, movie matching, request errors');

// Local library uses only a user-selected private IPv4 origin and the documented library API.
const serverMenu=()=>{buttons[0]();choose(selection.items.findIndex(e=>e.action==='server'));};
let count=requests.length;
store.larik4k_server_url='https://example.com';serverMenu();assert.equal(requests.length,count);assert.match(notice,/локальный адрес/);
store.larik4k_server_url='http://192.168.1.131:8090/?token=bad';serverMenu();assert.equal(requests.length,count);
store.larik4k_server_url='http://192.168.1.131:8090';
const hash='1234567890abcdef1234567890abcdef12345678';
serverMenu();
assert.equal(requests.at(-1).method,'POST');assert.equal(requests.at(-1).url,'http://192.168.1.131:8090/torrents');
assert.deepEqual(JSON.parse(requests.at(-1).body),{action:'list'});
respond([{hash,title:'Big Buck Bunny <img>',file_stats:[{id:2,path:'film/Big Buck Bunny.mp4',length:1024},{id:1,path:'file.exe'},{id:-1,path:'x.mp4'}]},{hash:'invalid',title:'bad'}]);
assert.match(notice,/подключён/);assert.match(selection.items[0].title,/&lt;img&gt;/);assert.equal(selection.items.length,3);
choose(0);assert.equal(selection.items.length,2);choose(0);
assert.equal(played.url,'http://192.168.1.131:8090/stream/Big%20Buck%20Bunny.mp4?link='+hash+'&index=2&play');
serverMenu();respond([{hash,title:'Sintel'}]);choose(0);
assert.deepEqual(JSON.parse(requests.at(-1).body),{action:'get',hash});
respond({file_stats:[{id:3,path:'Sintel.webm'}]});choose(0);assert.match(played.url,/Sintel.webm.*index=3/);
serverMenu();respond([],200);assert.match(notice,/записей 0/);
serverMenu();respond({},403);assert.match(notice,/HTTP 403/);
serverMenu();respond({},401);assert.match(notice,/HTTP 401/);
serverMenu();requests.at(-1).onerror();assert.match(notice,/CORS/);
console.log('PASS: LAN origin validation, library list/get, safe video selection, direct playback, empty list, access and network errors');

// Native source menu integration and conservative card matching.
let children=[], cardChildren=[];
const nativeHolder={find:sel=>{
    if(sel==='.larik4k-source') return {length:children.length};
    if(sel==='.larik4k-card') return {length:cardChildren.length};
    if(sel==='.buttons--container') return {first:()=>({length:1,append:btn=>children.push(btn)})};
    return {first:()=>({length:1,append:btn=>cardChildren.push(btn)})};
}};
let beforeButtons=buttons.length;
let event={type:'complite',data:{movie:{title:'Синтел',original_title:'Sintel',release_date:'2010-01-01'}},object:{activity:{render:()=>nativeHolder}}};
listeners.full(event);listeners.full(event);
assert.equal(children.length,1);assert.equal(cardChildren.length,1);
assert.match(children[0].html,/data-subtitle="Larik 4K/);assert.match(children[0].html,/<span>TorrServer<\/span>/);
const nativeClick=buttons[beforeButtons];
nativeClick();
respond([{hash,title:'Sintel.2010.1080p',file_stats:[{id:1,path:'Sintel.mp4'}]},{hash,title:'Big Buck Bunny'},{hash,title:'Sintel 2'},{hash,title:'Sintel 2012'}]);
assert.match(selection.title,/Синтел/);assert.equal(selection.items.filter(e=>e.entry).length,1);assert.match(selection.items[0].title,/Sintel.2010/);
choose(0);choose(0);assert.match(played.url,/Sintel.mp4/);
nativeClick();respond([{hash,title:'Big Buck Bunny'}]);assert.match(selection.items[0].title,/нет совпадений/);
choose(1);assert.equal(selection.items[0].title,'Big Buck Bunny');
console.log('PASS: native source registration, no duplicates, card match, no-match and explicit library fallback');
