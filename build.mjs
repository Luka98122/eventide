import fs from 'fs';import zlib from 'zlib';
const rd=f=>fs.readFileSync('src/'+f,'utf8');
const glsl=s=>s.split('\n').map(l=>/^\/\/@/.test(l.trim())?l.trim():l.replace(/\/\/.*$/,'').trim()).filter(Boolean)
 .map(l=>l[0]=='#'||l.startsWith('//@')?l+'\n':l.replace(/\s+/g,' ').replace(/ ?([{}();,=+\-*\/<>?:&|!]) ?/g,'$1')+'\n').join('');
const js=s=>s.split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('//')).join('\n');
const S={};for(const k of['common','hole','sea','nave','frac','void','post'])S[k]=glsl(rd(k+'.glsl'));
let code='const S='+JSON.stringify(S)+';\n'+js(rd('music.js'))+'\n'+js(rd('main.js'));
if(!process.argv.includes('dev'))code=code.replace('window.DBG={};','').replace(/Object\.assign\(window\.DBG,.*?\}\}?\);(?=window\.READY)/,'');
const head='<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>EVENTIDE</title><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}body{display:grid;place-items:center}canvas,p{grid-area:1/1}p{margin:0;z-index:1;color:#d8cfc4;font:300 16px "Avenir Next","Segoe UI",Helvetica,Arial,sans-serif;letter-spacing:.06em;cursor:default;white-space:pre-wrap}</style><body><canvas></canvas><p></p><script>';
let n=0,out;
for(let i=0;i<20;i++){const c=code.replace('@BYTES@',n.toLocaleString('en-US'));
 const z=zlib.deflateRawSync(Buffer.from('(()=>{'+c+'})()'),{level:9}).toString('base64');
 out=head+`(async()=>{const s=document.createElement('script');s.textContent=await new Response(new Blob([Uint8Array.from(atob("${z}"),c=>c.charCodeAt())]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();document.body.append(s)})()</script></body></html>`;
 const m=Buffer.byteLength(out);if(m==n)break;n=m}
fs.writeFileSync('eventide.html',out);fs.writeFileSync('index.html',out); // same file, served by GitHub Pages
console.log('packed',Buffer.byteLength(out),'of 65536; label',n,'; unpacked',code.length);
// readable twin: same code, no compression
let m=0,page;for(let i=0;i<20;i++){let c='const S={'+Object.keys(S).map(k=>k+':String.raw`'+rd(k+'.glsl').trimEnd()+'`').join(',\n')+'};\n'+rd('music.js')+rd('main.js');
 c=c.replace('window.DBG={};','').replace(/Object\.assign\(window\.DBG,.*?\}\}?\);(?=window\.READY)/,'').replace('@BYTES@',m.toLocaleString('en-US'));
 page=head.replace('</title>','</title><meta name="claude:search" content="A two-minute real-time demoscene intro called Eventide. An ember falls into a night sea, drifts through a flooded cathedral and a golden fractal, and collapses into a black hole. Click to play with music; space pauses, arrow keys seek. Raymarched WebGL graphics, 64k intro, shader demo.">')+'\n{\n'+c+'}\n</script></body></html>';
 const k=Buffer.byteLength(page);if(k==m)break;m=k}
fs.writeFileSync('eventide-source.html',page);console.log('readable',Buffer.byteLength(page),page.includes('DBG'));
