import {build} from 'esbuild';
import fs from 'node:fs';
const out='www';
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out+'/fonts',{recursive:true});
const faces=[];
for(const [fam,pkg,ws] of [['Barlow','barlow',[400,500,600,700]],['Barlow Condensed','barlow-condensed',[600,700]]])
 for(const w of ws)for(const sub of ['latin','latin-ext']){const f=`${pkg}-${sub}-${w}-normal.woff2`;fs.copyFileSync(`node_modules/@fontsource/${pkg}/files/${f}`,`${out}/fonts/${f}`);faces.push(`@font-face{font-family:"${fam}";font-style:normal;font-weight:${w};font-display:swap;src:url(fonts/${f}) format("woff2")}`)}
let html=fs.readFileSync('src/index.html','utf8');
html=html.replace(/<link rel="preconnect"[^>]*>\n/g,'').replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>\n/,'').replace('<style>','<style>\n'+faces.join('\n')+'\n');
fs.writeFileSync(out+'/index.html',html);
await build({entryPoints:['src/ui.js'],bundle:true,minify:true,format:'iife',target:['chrome90','safari15'],outfile:out+'/app.js',logLevel:'warning'});
console.log('www hazır');
