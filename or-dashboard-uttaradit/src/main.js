/* ===== สถานะ, เมนู, ตัวกรอง, เหตุการณ์ ===== */
const ICON={
  home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',build:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 21v-5h6v5M8 7h2M14 7h2M8 11h2M14 11h2"/>',
  pulse:'<path d="M3 12h4l2-6 4 12 2-6h6"/>',alert:'<path d="M12 3l10 18H2L12 3zM12 10v5M12 18v.5"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5L16 9.5"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5M17 4.5a3.5 3.5 0 010 7M22 21c0-3-1.8-5-4.5-5.8"/>',
  file:'<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  logo:'<rect x="2" y="2" width="28" height="28" rx="8" fill="var(--accent)"/><path d="M16 7v18M7 16h18" stroke="var(--accent-ink)" stroke-width="3.2" stroke-linecap="round"/>'};
const PAGES=[
  {id:'overview',exp:1,g:'ภาพรวม',label:'ภาพรวม',ic:'home',fn:pgOverview,range:1,dept:1,sub:'สรุปผ่าตัดตามช่วงเวลาและแผนก'},
  {id:'daily',label:'ผ่าตัดรายวัน',ic:'cal',fn:pgDaily,dept:1,sub:'ไทม์ไลน์ห้องและรายการของแต่ละวัน'},
  {id:'period',label:'สถิติตามช่วงเวลา',ic:'chart',fn:pgPeriod,dept:1,range:1,exp:1,sub:'รายวัน สัปดาห์ เดือน ปีงบประมาณ ปีปฏิทิน'},
  {id:'dept',exp:1,label:'ตามแผนก',ic:'build',fn:pgDept,range:1,sub:'เปรียบเทียบตัวชี้วัดแต่ละแผนก'},
  {id:'outcome',g:'คุณภาพและความปลอดภัย',label:'ผลการผ่าตัด',ic:'pulse',fn:pgOutcome,range:1,dept:1,sub:'ผลหลังผ่าตัดและเคสที่ต้องทบทวน'},
  {id:'adverse',label:'ผลข้างเคียงที่พบ',ic:'alert',fn:pgAdverse,range:1,dept:1,sub:'เหตุการณ์ไม่พึงประสงค์ ชนิดและความรุนแรง'},
  {id:'quality',label:'ศูนย์คุณภาพ',ic:'shield',fn:pgQuality,range:1,dept:1,sub:'ตัวชี้วัดคุณภาพเทียบเป้าหมาย'},
  {id:'list',g:'ข้อมูลและเอกสาร',label:'รายการผ่าตัด',ic:'list',fn:pgList,range:1,dept:1,sub:'ค้นหา กรอง และส่งออกรายการเคส'},
  {id:'people',label:'สถิติรายบุคคล',ic:'users',fn:pgPeople,range:1,sub:'แพทย์และพยาบาลที่เข้าห้องผ่าตัด'},
  {id:'ot',label:'OT และเอกสารส่งการเงิน',ic:'file',fn:pgOT,sub:'สรุปเวลานอกเวลา ส่งออก Excel/Word'},
  {id:'settings',label:'ตั้งค่าและข้อมูล',ic:'gear',fn:pgSettings,sub:'เกณฑ์ OT เป้าหมาย วันหยุด นำเข้าข้อมูล'},
];
const PRESETS=[['today','วันนี้'],['tweek','สัปดาห์นี้'],['tmonth','เดือนนี้'],['tquarter','ไตรมาสนี้ (ปีงบประมาณ)'],['tyear','ปีนี้'],['tfy','ปีงบประมาณนี้'],['d7','7 วันล่าสุดของข้อมูล'],['d30','30 วันล่าสุดของข้อมูล'],['d90','90 วันล่าสุดของข้อมูล'],['all','ทั้งหมด'],['custom','กำหนดเอง']];

function loadSettings(){
  const base=JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  try{const raw=localStorage.getItem('or-dash-settings');if(raw){const o=JSON.parse(raw);Object.assign(base,o,{mode:{...base.mode,...(o.mode||{})},rate:{...base.rate,...(o.rate||{})},targets:{...base.targets,...(o.targets||{})}})}}catch(e){}
  return base;
}
const S={palette:'teal',side:'blue',all:[],sample:true,settings:loadSettings(),range:{preset:'today',from:'',to:''},dept:'all',page:'overview',daily:'',minDate:'',maxDate:'',
  period:{g:'month',metric:'cases',by:'none'},list:{q:'',room:'',type:'',status:'',page:0},people:{group:'doctor',q:'',sel:null,gran:'month'},ot:{month:'',group:'all',onlyOT:true,off:new Set()}};

function setData(cases,sample){
  S.all=cases;S.sample=sample;
  S.minDate=cases.length?cases[0].date:ymd(new Date());S.maxDate=cases.length?cases[cases.length-1].date:ymd(new Date());
  S.daily=S.maxDate;S.people.sel=null;S.ot.month='';S.ot.off=new Set();S.list.page=0;
  applyPreset(S.range.preset==='custom'?'today':S.range.preset);
}
function applyPreset(p){
  const mx=S.maxDate,td=ymd(new Date());let from=S.minDate,to=mx;
  if(p==='d7')from=addDays(mx,-6);else if(p==='d30')from=addDays(mx,-29);else if(p==='d90')from=addDays(mx,-89);
  else if(p==='today'){from=td;to=td}
  else if(p==='tweek'){from=isoWeekStart(td);to=td}
  else if(p==='tmonth'){from=td.slice(0,7)+'-01';to=td}
  else if(p==='tquarter'){const m=+td.slice(5,7),qm=m>=10?10:m>=7?7:m>=4?4:1;from=td.slice(0,4)+'-'+pad2(qm)+'-01';to=td}
  else if(p==='tyear'){from=td.slice(0,4)+'-01-01';to=td}
  else if(p==='tfy'){from=(fyOf(td)-1)+'-10-01';to=td}
  if(p==='custom'){from=S.range.from||from;S.range.to=S.range.to||to;S.range.preset='custom';return derive()}
  S.range={preset:p,from:maxStr(from,S.minDate),to};derive();
}
function derive(){
  const {from,to}=S.range;
  S.rangeCases=S.all.filter(c=>c.date>=from&&c.date<=to);
  S.scoped=S.dept==='all'?S.rangeCases:S.rangeCases.filter(c=>c.dept===S.dept);
  const n=(parseYmd(to)-parseYmd(from))/864e5+1,pf=addDays(from,-n),pt=addDays(from,-1);
  const pv=S.all.filter(c=>c.date>=pf&&c.date<=pt&&(S.dept==='all'||c.dept===S.dept));
  S.prevScoped=pv.length&&pf>=S.minDate?pv:null;
}


/* ----- ชุดสี (ธีม) Modern Flint 4 สี + เขียวน้ำทะเลเดิม ----- */
const PAL_TOKENS=['--accent','--accent-ink','--accent-soft','--bg','--panel','--soft','--line','--ink','--muted','--blob1','--blob2','--blob3','--side-ink','--glass-bg','--c1'];
const mkPal=(L,D)=>({light:L,dark:D});
const PALETTES={
  teal:{name:'เขียวน้ำทะเล (เดิม)'},
  flint:{name:'Modern Flint · เทาอ่อน #C4BCBA',...mkPal(
    {'--accent':'#6b5d59','--accent-ink':'#ffffff','--accent-soft':'#e9e2e0','--bg':'#f2efee','--soft':'#ebe7e5','--line':'#dcd5d3','--ink':'#2a2321','--muted':'#6f6460','--blob1':'rgba(196,188,186,.90)','--blob2':'rgba(150,140,138,.45)','--blob3':'rgba(120,128,140,.30)','--side-ink':'#3a2f2c'},
    {'--accent':'#d4cbc8','--accent-ink':'#231e1d','--accent-soft':'#3b3432','--bg':'#1b1817','--panel':'#262120','--soft':'#2f2a29','--line':'#3d3634','--ink':'#ece6e4','--muted':'#aca19d','--blob1':'rgba(196,188,186,.30)','--blob2':'rgba(120,110,108,.35)','--blob3':'rgba(90,100,115,.30)','--side-ink':'#e8e1df','--glass-bg':'rgba(44,37,36,.45)'})},
  slate:{name:'Modern Flint · หินชนวนเทา',...mkPal(
    {'--accent':'#565e67','--accent-ink':'#ffffff','--accent-soft':'#e3e6e9','--bg':'#eff1f3','--soft':'#e6e9ec','--line':'#d6dade','--ink':'#1f242a','--muted':'#5f6872','--blob1':'rgba(120,128,138,.55)','--blob2':'rgba(90,100,112,.40)','--blob3':'rgba(160,165,172,.45)','--side-ink':'#262c33'},
    {'--accent':'#aab3bd','--accent-ink':'#12161a','--accent-soft':'#2b3138','--bg':'#14171a','--panel':'#1d2126','--soft':'#262b31','--line':'#343a41','--ink':'#e6e9ec','--muted':'#9aa3ac','--blob1':'rgba(150,158,168,.30)','--blob2':'rgba(90,100,112,.40)','--blob3':'rgba(70,80,95,.35)','--side-ink':'#dfe3e7','--glass-bg':'rgba(32,37,43,.45)'})},
  blue:{name:'Modern Flint · น้ำเงินเทา #46566F',...mkPal(
    {'--accent':'#46566f','--accent-ink':'#ffffff','--accent-soft':'#dfe5ee','--bg':'#eef1f5','--soft':'#e4e9f0','--line':'#d3dae4','--ink':'#1b2433','--muted':'#56637a','--blob1':'rgba(70,86,111,.55)','--blob2':'rgba(110,130,165,.45)','--blob3':'rgba(63,81,90,.30)','--side-ink':'#1f2b40'},
    {'--accent':'#9fb2d1','--accent-ink':'#0f1622','--accent-soft':'#263245','--bg':'#10151d','--panel':'#19202b','--soft':'#212a37','--line':'#2f3a4a','--ink':'#e3e8f0','--muted':'#93a1b8','--blob1':'rgba(111,135,175,.38)','--blob2':'rgba(70,86,111,.50)','--blob3':'rgba(63,81,90,.30)','--side-ink':'#dbe3f0','--glass-bg':'rgba(26,34,48,.45)'})},
  orange:{name:'ส้ม (ข้อมูลและกราฟสีส้ม)',...mkPal(
    {'--accent':'#e8590c','--accent-ink':'#ffffff','--accent-soft':'#ffe8d6','--bg':'#fff6ee','--soft':'#fdeee2','--line':'#f3dcc8','--ink':'#2b1d12','--muted':'#80614a','--blob1':'rgba(255,146,43,.45)','--blob2':'rgba(255,196,120,.50)','--blob3':'rgba(232,89,12,.25)','--side-ink':'#3a2412'},
    {'--accent':'#ffa94d','--accent-ink':'#1d1208','--accent-soft':'#3b2616','--bg':'#171009','--panel':'#211810','--soft':'#2b2016','--line':'#3d2e1f','--ink':'#f6ece3','--muted':'#b9a08a','--blob1':'rgba(255,146,43,.30)','--blob2':'rgba(160,80,20,.40)','--blob3':'rgba(255,196,120,.15)','--side-ink':'#f3e6d9','--glass-bg':'rgba(46,32,20,.45)'})},
  navy:{name:'น้ำเงินกรมท่า (แบบ Freepik)',...mkPal(
    {'--accent':'#0063b2','--accent-ink':'#ffffff','--accent-soft':'#dbe9f6','--bg':'#f1f2f4','--soft':'#e6ebf1','--line':'#d3dbe4','--ink':'#0a0a6e','--muted':'#5f7387','--blob1':'rgba(0,99,178,.35)','--blob2':'rgba(173,189,203,.60)','--blob3':'rgba(10,10,110,.22)','--side-ink':'#ffffff','--glass-bg':'rgba(12,12,112,.88)'},
    {'--accent':'#4aa3ee','--accent-ink':'#06122a','--accent-soft':'#16264a','--bg':'#0b0d24','--panel':'#12163a','--soft':'#1a1f4a','--line':'#262d62','--ink':'#e8ecff','--muted':'#9aa6d2','--blob1':'rgba(0,99,178,.40)','--blob2':'rgba(10,10,110,.55)','--blob3':'rgba(173,189,203,.15)','--side-ink':'#ffffff','--glass-bg':'rgba(8,8,90,.60)'})},
  ember:{name:'ส้มมืด (แบบ Power BI)',...mkPal(
    {'--accent':'#f47c20','--accent-ink':'#ffffff','--accent-soft':'#ffe5cf','--bg':'#eceae8','--soft':'#e3dfdb','--line':'#d6d0ca','--ink':'#25272a','--muted':'#6f6760','--blob1':'rgba(244,124,32,.35)','--blob2':'rgba(193,63,56,.22)','--blob3':'rgba(250,176,40,.30)','--side-ink':'#f3efeb','--glass-bg':'rgba(40,42,46,.88)'},
    {'--accent':'#f47c20','--accent-ink':'#1a1008','--accent-soft':'#3a2a1c','--bg':'#1e2023','--panel':'#282a2e','--soft':'#303338','--line':'#3b3e44','--ink':'#f2f2f2','--muted':'#a5a7ab','--blob1':'rgba(244,124,32,.18)','--blob2':'rgba(193,63,56,.16)','--blob3':'rgba(250,176,40,.10)','--side-ink':'#f2f2f2','--glass-bg':'rgba(36,38,42,.65)'})},
  green:{name:'Modern Flint · เขียวอมเทา #3F515A',...mkPal(
    {'--accent':'#3f515a','--accent-ink':'#ffffff','--accent-soft':'#dde6e9','--bg':'#edf1f2','--soft':'#e2e9eb','--line':'#d2dcdf','--ink':'#18262b','--muted':'#52666d','--blob1':'rgba(63,81,90,.55)','--blob2':'rgba(90,125,135,.40)','--blob3':'rgba(196,188,186,.40)','--side-ink':'#1b2f35'},
    {'--accent':'#92b0b9','--accent-ink':'#0e1618','--accent-soft':'#243238','--bg':'#0f1517','--panel':'#182024','--soft':'#20292d','--line':'#2e3a3f','--ink':'#e1eaec','--muted':'#90a5ab','--blob1':'rgba(100,140,152,.38)','--blob2':'rgba(63,81,90,.55)','--blob3':'rgba(196,188,186,.18)','--side-ink':'#d9e6e9','--glass-bg':'rgba(22,34,38,.45)'})},
};
function isDarkMode(){const r=document.documentElement;return r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches}
function applyPalette(){
  const r=document.documentElement,P=PALETTES[S.palette]||PALETTES.teal;
  PAL_TOKENS.forEach(k=>r.style.removeProperty(k));
  r.dataset.pal=S.palette;r.dataset.side=S.side||'blue';
  const m=P[isDarkMode()?'dark':'light'];
  if(m){Object.entries(m).forEach(([k,v])=>r.style.setProperty(k,v));r.style.setProperty('--c1',m['--accent'])}
}
function setPalette(id){if(!PALETTES[id])id='teal';S.palette=id;try{localStorage.setItem('or-dash-palette',id)}catch(e){}applyPalette();const f=$('fTheme');if(f)f.value=id}

/* ----- วาดหน้าจอ ----- */
const $=id=>document.getElementById(id);
function renderNav(){
  let h='<div class="brand"><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">'+ICON.logo+'</svg><div><b>ห้องผ่าตัด</b><span>รพ.อุตรดิตถ์</span></div></div><nav class="nav" aria-label="เมนูหลัก">';
  PAGES.forEach(p=>{if(p.g)h+='<div class="grp">'+p.g+'</div>';h+='<button data-nav="'+p.id+'"'+(S.page===p.id?' aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[p.ic]+'</svg>'+p.label+'</button>'});
  h+='</nav><div class="foot">ข้อมูลจาก HOSxP XE<br>(นำเข้าผ่านไฟล์ CSV)</div>';
  $('side').innerHTML=h;
}
function renderTop(){
  const pg=PAGES.find(p=>p.id===S.page);
  $('ttl').innerHTML=esc(pg.label)+'<span class="sub">'+esc(pg.sub)+'</span>';
  $('ctlRange').style.display=pg.range?'':'none';
  {const ce=$('ctlExp');ce.style.display=pg.exp?'':'none';if(pg.exp){$('fSumG').value=sumGran(S);ce.querySelectorAll('button').forEach(b=>{if(pg.id==='dept')b.dataset.by='1';else delete b.dataset.by})}}$('ctlDept').style.display=pg.dept?'':'none';
  $('fPeriod').innerHTML=PRESETS.map(([v,t])=>'<option value="'+v+'"'+(S.range.preset===v?' selected':'')+'>'+t+'</option>').join('');
  $('rangeTxt').textContent=fmtDate(S.range.from)+(S.range.from!==S.range.to?' – '+fmtDate(S.range.to):'');$('fFrom').value=S.range.from;$('fTo').value=S.range.to;$('fFrom').style.display=$('fTo').style.display=S.range.preset==='custom'?'':'none';
  $('fFrom').min=$('fTo').min=S.minDate;$('fFrom').max=$('fTo').max=S.maxDate;
  const names=[...new Set([...DEPTS.map(d=>d.name),...S.all.map(c=>c.dept)])].filter(n=>S.all.some(c=>c.dept===n));
  $('fDept').innerHTML='<option value="all">ทุกแผนก</option>'+names.map(n=>'<option value="'+esc(n)+'"'+(S.dept===n?' selected':'')+'>'+esc(n)+'</option>').join('');
  $('dataBadge').className='badge '+(S.sample?'sample':'');$('dataBadge').textContent=S.sample?'ข้อมูลตัวอย่าง':'ข้อมูลที่นำเข้า';
}
function render(){
  const pg=PAGES.find(p=>p.id===S.page);
  const vw=$('view').clientWidth-40;FULL_W=Math.max(280,Math.min(1200,vw-34));HALF_W=vw>=854?Math.floor((vw-14)/2-34):FULL_W;
  renderNav();renderTop();
  let h=(S.sample&&pg.id!=='settings'?'<div class="banner">กำลังแสดงข้อมูลตัวอย่างสมมติ ชื่อบุคลากรและตัวเลขทั้งหมดไม่ใช่ข้อมูลจริง นำเข้าข้อมูลจริงได้ที่เมนู ตั้งค่าและข้อมูล</div>':'');
  try{h+=pg.fn(S)}catch(e){h+='<div class="banner" style="background:var(--bad-bg);color:var(--bad)">แสดงหน้านี้ไม่สำเร็จ: '+esc(e.message)+'</div>';console.error(e)}
  $('view').innerHTML=h;render.w=$('view').clientWidth;
}
function go(id){if(!PAGES.some(p=>p.id===id))id='overview';S.page=id;render();window.scrollTo(0,0);try{if(location.hash!=='#'+id)history.replaceState(null,'','#'+id)}catch(e){try{location.hash=id}catch(e2){}}}
function toast(msg){const t=$('toast');t.textContent=msg;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>{t.hidden=true},4200)}
function rerenderKeep(id){const el=$(id),pos=el?el.selectionStart:0;render();const n=$(id);if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}}
function openCase(id){const html=caseDialog(S,id);if(!html)return;$('dlg').innerHTML='<div style="min-width:min(480px,80vw)">'+html+'</div>';try{$('dlg').showModal()}catch(e){$('dlg').setAttribute('open','')}}

/* ----- เหตุการณ์ ----- */
document.addEventListener('click',async ev=>{
  const t=ev.target.closest('[data-nav],[data-act],[data-per],[data-tg],[data-ds],[data-pm],[data-pb],[data-pgrp],[data-pgran],[data-otg],[data-case],[data-dept],[data-person]');if(!t)return;
  const d=t.dataset;
  if(d.nav)return go(d.nav);
  if(d.case)return openCase(d.case);
  if(d.dept){S.dept=d.dept;derive();return go('overview')}
  if(d.person){S.people.sel=d.person;return render()}
  if(d.per){S.period.g=d.per;return render()}
  if(d.tg){S.sumG=d.tg;return render()}
  if(d.ds){S.dailyScope=d.ds;return render()}
  if(d.pm){S.period.metric=d.pm;return render()}
  if(d.pb){S.period.by=d.pb;return render()}
  if(d.pgrp){S.people.group=d.pgrp;S.people.sel=null;return render()}
  if(d.pgran){S.people.gran=d.pgran;return render()}
  if(d.otg){S.ot.group=d.otg;S.ot.off=new Set();return render()}
  switch(d.act){
    case 'sumcsv':case 'sumxlsx':case 'sumpdf':{try{const g=sumGran(S),D=summaryData(S,g,!!d.by);const nm='สรุปสถิติห้องผ่าตัด'+(d.by?'-แยกแผนก':'')+'-'+sumGLabel(g)+'-'+S.range.from+'_'+S.range.to;let ok;
      if(d.act==='sumcsv')ok=await saveFile(nm+'.csv',summaryCSV(D),'text/csv');
      else if(d.act==='sumxlsx')ok=await saveFile(nm+'.xlsx',new Blob([summaryXlsx(S,D,g)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
      else ok=await saveFile(nm+'.pdf',await summaryPdf(S,D,g),'application/pdf');
      if(ok)toast('ส่งออกตารางสรุป ('+sumGLabel(g)+') แล้ว')}catch(e){console.error(e);toast('ส่งออกไม่สำเร็จ: '+e.message)}break}
    case 'sumprev':await openSummaryPreview(S,!!d.by);break;
    case 'prevclose':$('prev').close();break;
    case 'prevprint':if(!printSummaryPreview(S))toast('ยังไม่มีตัวอย่างให้พิมพ์');else toast('กำลังเปิดหน้าต่างพิมพ์ ถ้าไม่ขึ้นให้กดดาวน์โหลด PDF แล้วพิมพ์จากไฟล์');break;
    case 'closedlg':$('dlg').close();break;
    case 'dayprev':dailyStep(S,-1);render();break;
    case 'daynext':dailyStep(S,1);render();break;
    case 'daylast':S.daily=S.maxDate;render();break;
    case 'pgprev':S.list.page=Math.max(0,S.list.page-1);render();break;
    case 'pgnext':S.list.page++;render();break;
    case 'exportlist':await saveFile('รายการผ่าตัด.csv',casesToCSV(listFilter(S)),'text/csv');toast('ส่งออกรายการแล้ว');break;
    case 'exportall':await saveFile('ข้อมูลห้องผ่าตัดทั้งหมด.csv',casesToCSV(S.all),'text/csv');toast('ส่งออกข้อมูลแล้ว');break;
    case 'tpl':await saveFile('แม่แบบนำเข้าข้อมูลห้องผ่าตัด.csv',templateCSV(),'text/csv');break;
    case 'usesample':setData(generateSample(),true);toast('กลับไปใช้ข้อมูลตัวอย่างแล้ว');render();break;
    case 'savesettings':saveSettings();break;
    case 'resetsettings':S.settings=JSON.parse(JSON.stringify(DEFAULT_SETTINGS));persist();derive();toast('คืนค่าเริ่มต้นแล้ว');render();break;
    case 'xlsx':case 'docx':{
      const {ps,month}=otData(S),sel=ps.filter(p=>!S.ot.off.has(p.key));if(!sel.length)return;
      try{
        if(d.act==='xlsx'){const ok=await saveFile('OT-ห้องผ่าตัด-'+month+'.xlsx',new Blob([buildXlsx(S,sel,month)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));if(ok)toast('ส่งออก Excel แล้ว')}
        else{const blob=await buildDocx(S,sel,month);const ok=await saveFile('OT-ห้องผ่าตัด-'+month+'.docx',blob);if(ok)toast('ส่งออก Word แล้ว')}
      }catch(e){console.error(e);toast('ส่งออกไม่สำเร็จ: '+e.message)}
      break}
  }
});
document.addEventListener('change',async ev=>{
  const t=ev.target,id=t.id;
  if(id==='fPeriod'){applyPreset(t.value);return render()}
  if(id==='fFrom'||id==='fTo'){S.range.preset='custom';S.range.from=$('fFrom').value||S.minDate;S.range.to=$('fTo').value||S.maxDate;if(S.range.from>S.range.to)[S.range.from,S.range.to]=[S.range.to,S.range.from];derive();return render()}
  if(id==='fDept'){S.dept=t.value;derive();return render()}
  if(id==='dailyDate'){if(t.value)S.daily=t.value<S.minDate?S.minDate:t.value>S.maxDate?S.maxDate:t.value;return render()}
  if(id==='listRoom'){S.list.room=t.value;S.list.page=0;return render()}
  if(id==='listType'){S.list.type=t.value;S.list.page=0;return render()}
  if(id==='listStatus'){S.list.status=t.value;S.list.page=0;return render()}
  if(id==='otMonth'){S.ot.month=t.value;S.ot.off=new Set();return render()}
  if(id==='otOnly'){S.ot.onlyOT=t.checked;S.ot.off=new Set();return render()}
  if(id==='otAll'){const {ps}=otData(S);S.ot.off=t.checked?new Set():new Set(ps.map(p=>p.key));return render()}
  if(t.dataset&&t.dataset.otsel){t.checked?S.ot.off.delete(t.dataset.otsel):S.ot.off.add(t.dataset.otsel);return render()}
  if(id==='csvFile'&&t.files[0]){
    try{const text=await t.files[0].text();const {cases,bad}=importCases(text);if(!cases.length)throw new Error('ไม่พบแถวที่ใช้ได้');S.range.preset='all';setData(cases,false);S.dept='all';derive();toast('นำเข้า '+num(cases.length)+' รายการ'+(bad?' (ข้าม '+bad+' แถวที่อ่านไม่ได้)':''));render()}
    catch(e){toast('นำเข้าไม่สำเร็จ: '+e.message)}
    t.value='';
  }
});
document.addEventListener('input',ev=>{
  const id=ev.target.id;
  if(id==='listQ'){S.list.q=ev.target.value;S.list.page=0;clearTimeout(S._q);S._q=setTimeout(()=>rerenderKeep('listQ'),250)}
  if(id==='peopleQ'){S.people.q=ev.target.value.trim();clearTimeout(S._q);S._q=setTimeout(()=>rerenderKeep('peopleQ'),250)}
});
$('themeBtn').addEventListener('click',()=>{const r=document.documentElement;r.dataset.theme=isDarkMode()?'light':'dark'});
new MutationObserver(()=>applyPalette()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyPalette)}catch(e){}
$('fTheme').innerHTML=Object.entries(PALETTES).map(([k,v])=>'<option value="'+k+'">'+v.name+'</option>').join('');
$('fSumG').innerHTML=SUM_G.map(x=>'<option value="'+x[0]+'">'+x[1]+'</option>').join('');
$('fSumG').addEventListener('change',e=>{S.sumG=e.target.value;render()});
$('fTheme').addEventListener('change',e=>setPalette(e.target.value));
$('fSide').addEventListener('change',e=>{S.side=e.target.value;try{localStorage.setItem('or-dash-side',S.side)}catch(x){}applyPalette()});
window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(id&&id!==S.page&&PAGES.some(p=>p.id===id)){S.page=id;render()}});
let _rw=0;window.addEventListener('resize',()=>{clearTimeout(_rw.t);_rw={t:setTimeout(()=>{const w=$('view').clientWidth;if(Math.abs(w-(render.w||0))>20)render()},200)}});
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))$('dlg').close()});

function persist(){try{localStorage.setItem('or-dash-settings',JSON.stringify(S.settings))}catch(e){}}
function saveSettings(){
  const v=id=>$(id).value,n=(id,d)=>{const x=parseFloat(v(id));return isNaN(x)?d:x},st=S.settings;
  if(isNaN(toMin(v('s_workStart')))||isNaN(toMin(v('s_workEnd')))||toMin(v('s_workEnd'))<=toMin(v('s_workStart'))){toast('เวลาราชการไม่ถูกต้อง: เวลาสิ้นสุดต้องหลังเวลาเริ่ม');return}
  st.workStart=v('s_workStart');st.workEnd=v('s_workEnd');st.rooms=Math.max(1,Math.round(n('s_rooms',8)));st.firstCaseBy=v('s_firstCaseBy')||'09:00';st.turnoverMax=n('s_turnoverMax',90);
  st.hospital=v('s_hospital');st.unit_name=v('s_unitName');st.unit=+v('s_unit');
  st.mode.doctor=v('s_modeDoctor');st.mode.nurse=v('s_modeNurse');st.rate.doctor=Math.max(0,n('s_rateDoctor',0));st.rate.nurse=Math.max(0,n('s_rateNurse',0));st.padNurse=Math.max(0,n('s_padNurse',0));
  Object.keys(st.targets).forEach(k=>{st.targets[k]=n('t_'+k,st.targets[k])});
  st.holidays=v('s_holidays').split(/[\s,;]+/).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)).sort().join('\n');
  persist();derive();toast('บันทึกการตั้งค่าแล้ว');render();
}

/* ----- เริ่มต้น ----- */
try{const pv=localStorage.getItem('or-dash-palette');if(pv&&PALETTES[pv])S.palette=pv}catch(e){}
try{const sv=localStorage.getItem('or-dash-side');if(sv)S.side=sv}catch(e){}
$('fSide').value=S.side;
setPalette(S.palette);
setData(generateSample(),true);
S.page=PAGES.some(p=>p.id===location.hash.slice(1))?location.hash.slice(1):'overview';
render();
