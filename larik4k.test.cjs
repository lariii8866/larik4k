const vm = require('node:vm'), fs = require('node:fs'), assert = require('node:assert/strict');
let selection, played, notice, registered=0, settings=0, tick, videos=[], calls=[], listeners={}, buttons=[], requests=[], store={};
const target={length:1,find:()=>({length:0}),append:()=>{}};
const Lampa={Noty:{show:s=>notice=s},Select:{show:s=>selection=s,close:()=>{}},Player:{play:x=>played=x},Controller:{toggle:()=>{}},Storage:{get:(k)=>store[k]||''},SettingsApi:{addComponent:()=>registered++,addParam:spec=>{settings++;assert.notEqual(spec.param.values,undefined);}},Listener:{follow:(key,cb)=>listeners[key]=cb}};
function XHR(){requests.push(this);this.open=(method,url)=>this.url=url;this.send=()=>calls.push(this.url);}
const context={window:{Lampa,appready:true,$:x=>x.startsWith('<')?{on:(ev,cb)=>buttons.push(cb)}:{eq:()=>target}},URL,XMLHttpRequest:XHR,console,document:{querySelectorAll:()=>videos},setInterval:fn=>{tick=fn;return 1},clearInterval:()=>{}};
const source=fs.readFileSync(require('node:path').join(__dirname,'larik4k.js'),'utf8');
vm.runInNewContext(source,context);vm.runInNewContext(source,context);
const choose=(i)=>selection.onSelect(selection.items[i]);
const respond=(data,status=200)=>{let r=requests.at(-1);r.status=status;r.responseText=JSON.stringify(data);r.onload();};
assert.equal(registered,1);assert.equal(settings,2);
buttons[0]();choose(4);assert.match(played.url,/2160-hevc/);
videos=[{src:played.url,videoWidth:3840,videoHeight:2160,paused:false}];tick();assert.match(notice,/3840×2160/);
buttons[0]();store.larik4k_stream_url='javascript:alert(1)';choose(2);assert.match(notice,/HTTP/);
buttons[0]();store.larik4k_stream_url='https://example.com/movie.m3u8';choose(2);assert.equal(played.url,store.larik4k_stream_url);
buttons[0]();choose(0);assert.equal(selection.items.length,3);choose(0);assert.match(calls.at(-1),/Big%20Buck%20Bunny/);
respond({query:{pages:{a:{videoinfo:[{derivatives:[
 {src:'https://upload.wikimedia.org/1080.webm',width:1920,height:1080,type:'video/webm; codecs="vp9, opus"'},
 {src:'https://upload.wikimedia.org/2160.webm',width:3840,height:2160,type:'video/webm; codecs="vp9, opus"'},
 {src:'https://upload.wikimedia.org/8k.webm',width:7680,height:4320,type:'video/webm; codecs="vp9"'},
 {src:'https://invalid.example/4k.mp4',width:3840,height:2160,type:'video/mp4; codecs="avc1"'}
]}]}}}});
assert.equal(selection.items.length,3);assert.match(selection.items[0].title,/4K.*VP9/);choose(0);assert.match(played.url,/2160.webm/);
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
assert.equal(selection.items.length,4);assert.match(selection.items[0].title,/4K.*HEVC/);choose(0);assert.match(played.url,/hevc.mp4/);
const holder={find:()=>({length:0,first:()=>({length:1,append:()=>{}})})};
listeners.full({type:'complite',data:{movie:{title:'Синтел', release_date:'2010-01-01'}},object:{activity:{render:()=>holder}}});
buttons.at(-1)();choose(0);assert.equal(selection.items.length,1);assert.match(selection.items[0].title,/Sintel/);
buttons[0]();choose(1);respond({},500);assert.match(notice,/HTTP 500/);assert.match(selection.title,/0.2.0/);
console.log('PASS: initialization, settings, test playback, dimension readout, URL validation, open catalog, quality ordering, HEVC priority, 8K/bitrate filtering, escaping, movie matching, request errors');
