require("fs").mkdirSync("dist",{recursive:true});
const fs=require('fs');
const r=f=>fs.readFileSync(f,'utf8');
const css=r('src/style.css'),body=r('src/body.html');
const js=['data','core','charts','pages1','pages2','export','main'].map(n=>r('src/'+n+'.js')).join('\n');
const head='<!DOCTYPE html>\n<html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n<title>แดชบอร์ดห้องผ่าตัด รพ.อุตรดิตถ์</title>\n<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet">\n<style>\n'+css+'</style></head><body>\n'+body;
const safe=s=>s.replace(/<\/script/gi,'<\\/script');
// artifact: ใช้ cdnjs
fs.writeFileSync('dist/index.html',head+'<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>\n<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>\n<script>\n'+js+'\n</script></body></html>');
// ไฟล์เดี่ยว: ฝังไลบรารีไว้ในไฟล์ ใช้ได้โดยไม่ต้องต่ออินเทอร์เน็ต
const x=r('node_modules/xlsx/dist/xlsx.full.min.js'),z=r('node_modules/jszip/dist/jszip.min.js');
fs.writeFileSync('dist/or-dashboard-standalone.html',head+'<script>'+safe(x)+'</script>\n<script>'+safe(z)+'</script>\n<script>\n'+js+'\n</script></body></html>');
console.log('built',fs.statSync('dist/index.html').size,fs.statSync('dist/or-dashboard-standalone.html').size);
