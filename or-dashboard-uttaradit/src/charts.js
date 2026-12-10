/* ===== กราฟ SVG เขียนเอง (ไม่พึ่งไลบรารี) — สีมาจากตัวแปรธีม ===== */
const CC=i=>'var(--c'+(i%11+1)+')';
let FULL_W=720,HALF_W=520;
const chartW=o=>Math.round(o&&o.half?HALF_W:FULL_W);
function niceScale(v){if(!(v>0))return {max:1,steps:4};const raw=v/5,p=Math.pow(10,Math.floor(Math.log10(raw)));const f=raw/p;const st=(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p;const steps=Math.ceil(v/st-1e-9);return {max:st*steps,steps}}
const tickFmt=v=>num(v,Number.isInteger(+v.toFixed(6))?0:(Math.abs(v)<10?1:0));
function legend(series){return '<div class="legend">'+series.map((s,i)=>'<span><i style="background:'+(s.color||CC(i))+'"></i>'+esc(s.name)+'</span>').join('')+'</div>'}
function axisY(W,H,pl,pt,pb,max,fmt,steps=4){fmt=fmt||tickFmt;
  let g='<g class="grid">';
  for(let i=0;i<=steps;i++){const v=max*i/steps,y=pt+(H-pt-pb)*(1-i/steps);
    g+='<line x1="'+pl+'" x2="'+(W-6)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'"/><text x="'+(pl-6)+'" y="'+(y+3.5).toFixed(1)+'" text-anchor="end">'+esc(fmt(v))+'</text>'}
  return g+'</g>';
}
function xLabels(labels,pl,W,y,slot,first){
  const n=labels.length;const minGap=Math.max(40,Math.max(...labels.map(l=>String(l).length))*6.6);const every=Math.max(1,Math.ceil(minGap/slot));let o='';
  for(let i=0;i<n;i+=every){const x=pl+slot*(i+.5);o+='<text x="'+x.toFixed(1)+'" y="'+y+'" text-anchor="middle">'+esc(labels[i])+'</text>'}
  return o;
}
function barChart(o){
  const W=chartW(o),H=o.h||250,pl=44,pr=6,pt=10,pb=30,n=o.labels.length,ser=o.series;
  if(!n)return '<div class="empty">ไม่มีข้อมูลในช่วงที่เลือก</div>';
  const stacked=o.stacked&&ser.length>1;
  let max=0;for(let i=0;i<n;i++){max=Math.max(max,stacked?sum(ser,s=>s.values[i]||0):Math.max(...ser.map(s=>s.values[i]||0)))}
  const sc0=niceScale(max*1.02);max=sc0.max;
  const slot=(W-pl-pr)/n,bw=Math.max(1.5,Math.min(34,slot*(stacked?.7:.78)/(stacked?1:ser.length)));
  let g=axisY(W,H,pl,pt,pb,max,o.fmt,sc0.steps);
  const base=H-pb,sc=(H-pt-pb)/max;
  for(let i=0;i<n;i++){
    const cx=pl+slot*(i+.5);let acc=0;
    ser.forEach((s,j)=>{
      const v=s.values[i]||0;if(!v)return;const h=v*sc,col=s.color||CC(j);
      const x=stacked?cx-bw/2:cx-bw*ser.length/2+j*bw,y=stacked?base-(acc+v)*sc:base-h;
      g+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(bw-(bw>4?1:0)).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="'+(bw>6?2:0)+'" fill="'+col+'"><title>'+esc(o.labels[i]+' · '+s.name+': '+(o.fmt?o.fmt(v):num(v)))+'</title></rect>';
      acc+=v});
  }
  g+=xLabels(o.labels,pl,W,H-10,slot);
  return '<div class="chart"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.title||'กราฟแท่ง')+'">'+g+'</svg>'+(ser.length>1?legend(ser):'')+'</div>';
}
function lineChart(o){
  const W=chartW(o),H=o.h||240,pl=44,pr=10,pt=10,pb=30,n=o.labels.length,ser=o.series;
  if(!n)return '<div class="empty">ไม่มีข้อมูลในช่วงที่เลือก</div>';
  let max=0;ser.forEach(s=>s.values.forEach(v=>{max=Math.max(max,v||0)}));if(o.target)max=Math.max(max,o.target);
  const sc1=o.max?{max:o.max,steps:4}:niceScale(max*1.05);max=sc1.max;
  const slot=(W-pl-pr)/n,sc=(H-pt-pb)/max,base=H-pb;
  let g=axisY(W,H,pl,pt,pb,max,o.fmt,sc1.steps);
  ser.forEach((s,j)=>{
    const col=s.color||CC(j);let d='',a='';
    s.values.forEach((v,i)=>{const x=pl+slot*(i+.5),y=base-(v||0)*sc;d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)+' '});
    if(o.area!==false&&ser.length===1)a='<path d="'+d+'L'+(pl+slot*(n-.5)).toFixed(1)+' '+base+' L'+(pl+slot*.5).toFixed(1)+' '+base+'Z" fill="'+col+'" opacity=".12"/>';
    g+=a+'<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="2" stroke-linejoin="round"/>';
    s.values.forEach((v,i)=>{if(n<=40||i===n-1){const x=pl+slot*(i+.5),y=base-(v||0)*sc;g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(i===n-1?4:2.5)+'" fill="'+col+'"><title>'+esc(o.labels[i]+' · '+s.name+': '+(o.fmt?o.fmt(v):num(v,1)))+'</title></circle>'}});
  });
  if(o.target!=null){const y=base-o.target*sc;g+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="var(--bad)" stroke-dasharray="5 4"/><text x="'+(W-pr)+'" y="'+(y-4).toFixed(1)+'" text-anchor="end" style="fill:var(--bad)">เป้าหมาย '+(o.fmt?o.fmt(o.target):o.target)+'</text>'}
  g+=xLabels(o.labels,pl,W,H-10,slot);
  return '<div class="chart"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.title||'กราฟเส้น')+'">'+g+'</svg>'+(ser.length>1?legend(ser):'')+'</div>';
}
function donut(items,o={}){
  items=items.filter(x=>x.value>0);const tot=sum(items,x=>x.value);
  if(!tot)return '<div class="empty">ไม่มีข้อมูล</div>';
  const R=70,r=44,C=90;let a0=-Math.PI/2,g='';
  items.forEach((x,i)=>{
    const col=x.color||CC(i),f=x.value/tot,a1=a0+f*Math.PI*2;
    if(f>=.9999){g+='<circle cx="'+C+'" cy="'+C+'" r="'+((R+r)/2)+'" fill="none" stroke="'+col+'" stroke-width="'+(R-r)+'"><title>'+esc(x.label+': '+num(x.value))+'</title></circle>'}
    else{const p=(rr,a)=>(C+rr*Math.cos(a)).toFixed(2)+' '+(C+rr*Math.sin(a)).toFixed(2),big=f>.5?1:0;
      g+='<path d="M'+p(R,a0)+' A'+R+' '+R+' 0 '+big+' 1 '+p(R,a1)+' L'+p(r,a1)+' A'+r+' '+r+' 0 '+big+' 0 '+p(r,a0)+'Z" fill="'+col+'" stroke="var(--panel)" stroke-width="1.5"><title>'+esc(x.label+': '+num(x.value)+' ('+num(f*100,1)+'%)')+'</title></path>'}
    a0=a1});
  g+='<text x="'+C+'" y="'+(C-2)+'" text-anchor="middle" class="lbl" style="font-size:22px;font-weight:700">'+num(tot)+'</text><text x="'+C+'" y="'+(C+14)+'" text-anchor="middle">'+esc(o.center||'เคส')+'</text>';
  const lg='<div class="legend" style="flex-direction:column;gap:3px">'+items.map((x,i)=>'<span><i style="background:'+(x.color||CC(i))+'"></i>'+esc(x.label)+' <b>'+num(x.value)+'</b> <span class="note">('+num(x.value*100/tot,1)+'%)</span></span>').join('')+'</div>';
  return '<div class="row chart" style="flex-wrap:nowrap;align-items:center;gap:14px"><svg viewBox="0 0 180 180" style="width:170px;flex:none" role="img" aria-label="'+esc(o.title||'สัดส่วน')+'">'+g+'</svg>'+lg+'</div>';
}
function hbars(items,o={}){
  if(!items.length)return '<div class="empty">ไม่มีข้อมูล</div>';
  const max=o.max||Math.max(...items.map(x=>x.value),1);
  return '<div class="hb">'+items.map((x,i)=>'<div>'+esc(x.label)+'</div><div class="bar"><b style="width:'+Math.max(1,x.value*100/max).toFixed(1)+'%;background:'+(x.color||o.color||CC(i))+'"></b></div><div class="n">'+(x.text||num(x.value))+'</div>').join('')+'</div>';
}
function heatmap(rows,cols,vals,o={}){
  const W=chartW(o),pl=46,pt=4,ch=24,H=pt+rows.length*ch+22,cw=(W-pl-4)/cols.length;let max=0;vals.forEach(r=>r.forEach(v=>{max=Math.max(max,v)}));
  let g='';
  rows.forEach((rl,i)=>{g+='<text x="'+(pl-6)+'" y="'+(pt+i*ch+ch/2+4)+'" text-anchor="end">'+esc(rl)+'</text>';
    cols.forEach((cl,j)=>{const v=vals[i][j],op=max?Math.max(.05,v/max):.05;
      g+='<rect x="'+(pl+j*cw+1).toFixed(1)+'" y="'+(pt+i*ch+1)+'" width="'+(cw-2).toFixed(1)+'" height="'+(ch-2)+'" rx="3" fill="var(--accent)" opacity="'+(v?op.toFixed(2):'.06')+'"><title>'+esc(rl+' '+cl+': '+num(v,o.d||0)+(o.unit||''))+'</title></rect>'})});
  cols.forEach((cl,j)=>{if(j%(cw<16?4:(o.every||2))===0)g+='<text x="'+(pl+j*cw+cw/2).toFixed(1)+'" y="'+(H-6)+'" text-anchor="middle">'+esc(cl)+'</text>'});
  return '<div class="chart"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.title||'แผนภาพความหนาแน่น')+'">'+g+'</svg></div>';
}
/* ไทม์ไลน์ห้องผ่าตัดของวันเดียว */
function gantt(cs,S){
  const rooms=[];for(let i=1;i<=S.settings.rooms;i++)rooms.push('OR'+i);
  cs.forEach(c=>{if(c.room&&!rooms.includes(c.room))rooms.push(c.room)});
  const W=chartW({}),pl=46,pt=6,rh=26,H=pt+rooms.length*rh+22,T0=0,T1=1440,sx=m=>pl+(m-T0)/(T1-T0)*(W-pl-6);
  const wS=toMin(S.settings.workStart),wE=toMin(S.settings.workEnd);
  let g='<rect x="'+sx(wS)+'" y="'+pt+'" width="'+(sx(wE)-sx(wS))+'" height="'+(rooms.length*rh)+'" fill="var(--accent)" opacity=".07"/>';
  for(let h=0;h<=24;h+=3){g+='<line x1="'+sx(h*60)+'" x2="'+sx(h*60)+'" y1="'+pt+'" y2="'+(pt+rooms.length*rh)+'" stroke="var(--line)"/><text x="'+sx(h*60)+'" y="'+(H-6)+'" text-anchor="middle">'+pad2(h)+':00</text>'}
  rooms.forEach((r,i)=>{g+='<text x="'+(pl-6)+'" y="'+(pt+i*rh+rh/2+4)+'" text-anchor="end">'+esc(r)+'</text>'});
  cs.forEach(c=>{
    const i=rooms.indexOf(c.room);if(i<0)return;const y=pt+i*rh+3;
    if(c.status==='cancelled'){g+='<circle cx="'+sx(c.start)+'" cy="'+(y+rh/2-3)+'" r="4" fill="none" stroke="var(--muted)" stroke-width="1.5"><title>'+esc('ยกเลิก '+hm(c.start)+' '+c.proc+' ('+c.cancel+')')+'</title></circle>';return}
    const di=DEPTS.findIndex(d=>d.name===c.dept);const col=CC(di<0?6:di);
    g+='<rect x="'+sx(c.start).toFixed(1)+'" y="'+y+'" width="'+Math.max(2,sx(c.end)-sx(c.start)).toFixed(1)+'" height="'+(rh-6)+'" rx="3" fill="'+col+'" '+(c.type==='emergency'?'stroke="var(--bad)" stroke-width="2"':'')+'><title>'+esc(hm(c.start)+'–'+hm(c.end)+' · '+c.dept+' · '+c.proc+' · '+typeLabel(c)+' · '+c.surgeon)+'</title></rect>';
  });
  return '<div class="chart"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="ไทม์ไลน์การใช้ห้องผ่าตัด">'+g+'</svg><div class="note">แถบสีอ่อนคือเวลาราชการ · กรอบแดง = ฉุกเฉิน · วงกลม = เคสที่ยกเลิก · เลื่อนเมาส์เหนือแท่งเพื่อดูรายละเอียด</div></div>';
}
