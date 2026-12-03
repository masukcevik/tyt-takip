import {build} from 'esbuild';
import fs from 'node:fs';
const target=process.argv[2]||'all';
const src=fs.readFileSync('src/index.html','utf8');
const opts=(backend,extra={})=>({entryPoints:['src/ui.js'],bundle:true,minify:true,format:'iife',target:['chrome90','safari15'],alias:{backend:'./src/'+backend},logLevel:'warning',...extra});

if(target==='all'||target==='app'){
 const out='www';fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out+'/fonts',{recursive:true});
 const faces=[];
 for(const [fam,pkg,ws] of [['Barlow','barlow',[400,500,600,700]],['Barlow Condensed','barlow-condensed',[600,700]]])
  for(const w of ws)for(const sub of ['latin','latin-ext']){const f=`${pkg}-${sub}-${w}-normal.woff2`;fs.copyFileSync(`node_modules/@fontsource/${pkg}/files/${f}`,`${out}/fonts/${f}`);faces.push(`@font-face{font-family:"${fam}";font-style:normal;font-weight:${w};font-display:swap;src:url(fonts/${f}) format("woff2")}`)}
 for(const f of fs.readdirSync('src/public'))fs.copyFileSync('src/public/'+f,out+'/'+f);
 const BUILD='tyt-'+Date.now();
 fs.writeFileSync(out+'/sw.js',fs.readFileSync('src/public/sw.js','utf8').replace('__BUILD__',BUILD));
 const head='<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" type="image/png" href="favicon-32.png">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="TYT Takip">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n';
 const html=src.replace('<title>TYT Takip</title>','<title>TYT Takip</title>\n'+head).replace(/<link rel="preconnect"[^>]*>\n/g,'').replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>\n/,'').replace('<style>','<style>\n'+faces.join('\n')+'\n');
 fs.writeFileSync(out+'/index.html',html.replace('<script src="app.js"></script>','<script src="app.js?v='+BUILD+'"></script>'));
 await build(opts('backend-firebase.js',{outfile:out+'/app.js'}));
 console.log('www (Firebase) hazır');
}
if(target==='all'||target==='artifact'){
 const r=await build(opts('backend-claude.js',{write:false,external:['firebase/*']}));
 const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\!--');
 fs.mkdirSync('dist',{recursive:true});
 fs.writeFileSync('dist/artifact.html',src.replace('<script src="app.js"></script>',()=>'<script>'+js+'</script>'));
 console.log('dist/artifact.html (Claude) hazır',Math.round(js.length/1024)+' KB');
}
