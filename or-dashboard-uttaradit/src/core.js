/* ===== แกนคำนวณ: วันที่ไทย, รวมสถิติ, คำนวณ OT ===== */
const TH_MON=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
const TH_MON_FULL=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
const TH_DOW=['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'];
const TH_DOW_FULL=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];
const fmtDate=(s,full)=>{if(!s)return '';const d=parseYmd(s);return d.getDate()+' '+(full?TH_MON_FULL:TH_MON)[d.getMonth()]+' '+(d.getFullYear()+543)};
const fmtDow=s=>TH_DOW[parseYmd(s).getDay()];
const fmtMonth=(ym,full)=>{const [y,m]=ym.split('-').map(Number);return (full?TH_MON_FULL:TH_MON)[m-1]+' '+(y+543)};
const fmtMonthShort=ym=>{const [y,m]=ym.split('-').map(Number);return TH_MON[m-1]+' '+String(y+543).slice(2)};
const fyOf=s=>{const [y,m]=s.split('-').map(Number);return m>=10?y+1:y};
const num=(n,d=0)=>(n==null||isNaN(n))?'-':Number(n).toLocaleString('th-TH',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=(a,b,d=1)=>b?num(a*100/b,d)+'%':'-';
const ratio=(a,b)=>b?a/b:0;
const hrs=min=>num(min/60,1);
const addDays=(s,n)=>{const d=parseYmd(s);d.setDate(d.getDate()+n);return ymd(d)};
const isoWeekStart=s=>{const d=parseYmd(s);const k=(d.getDay()+6)%7;d.setDate(d.getDate()-k);return ymd(d)};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sum=(a,f)=>a.reduce((s,x)=>s+(f?f(x):x),0);
const caseMin=c=>c.status==='done'?Math.max(0,c.end-c.start):0;
const typeLabel=c=>c.type==='emergency'?'ฉุกเฉิน':'ตามนัด';

/* ----- กลุ่มข้อมูลตามช่วงเวลา ----- */
function bucketKey(date,g){
  if(g==='day')return date;
  if(g==='week')return isoWeekStart(date);
  if(g==='month')return date.slice(0,7);
  if(g==='fy')return String(fyOf(date));
  if(g==='quarter'){const m=+date.slice(5,7);return fyOf(date)+'-Q'+(m>=10?1:m>=7?4:m>=4?3:2)}
  return date.slice(0,4);
}
function bucketLabel(k,g){
  if(g==='day')return fmtDate(k).replace(/ \d{4}$/,'');
  if(g==='week')return 'สัปดาห์ '+fmtDate(k).replace(/ \d{4}$/,'');
  if(g==='month')return fmtMonthShort(k);
  if(g==='fy')return 'ปีงบ '+(+k+543);
  if(g==='quarter'){const [y,q]=k.split('-Q');return 'ไตรมาส '+q+'/'+(+y+543)+' ('+['ต.ค.–ธ.ค.','ม.ค.–มี.ค.','เม.ย.–มิ.ย.','ก.ค.–ก.ย.'][q-1]+')'}
  return 'ปี '+(+k+543);
}
function bucketList(from,to,g){
  const out=[];const seen=new Set();
  let d=from;
  while(d<=to){const k=bucketKey(d,g);if(!seen.has(k)){seen.add(k);out.push(k)}d=addDays(d,1)}
  return out;
}

/* ----- ตัวชี้วัดรวมของชุดเคส ----- */
function summarize(cs,S){
  const done=cs.filter(c=>c.status==='done'),canc=cs.filter(c=>c.status==='cancelled');
  const emer=done.filter(c=>c.type==='emergency');
  const adv=done.filter(c=>c.adverse.length);
  const mins=sum(done,caseMin);
  const o=k=>done.filter(c=>c.outcome===k).length;
  const days=new Set(cs.map(c=>c.date)).size;
  return {total:cs.length,done:done.length,cancelled:canc.length,emergency:emer.length,elective:done.length-emer.length,
    minutes:mins,avgMin:ratio(mins,done.length),days,perDay:ratio(done.length,days),
    icu:o('icu'),reop:o('reop'),died:o('died'),home:o('home'),ward:o('ward'),
    advCases:adv.length,advEvents:sum(done,c=>c.adverse.length),
    ssi:done.filter(c=>c.adverse.some(a=>a.t==='ssi')).length,
    countBad:done.filter(c=>c.countOk===false).length};
}

/* ----- ตัวชี้วัดคุณภาพ ----- */
function qualityStats(cs,S){
  const st=S.settings, fcBy=toMin(st.firstCaseBy), wS=toMin(st.workStart), wE=toMin(st.workEnd);
  const sm=summarize(cs,S);
  // เคสแรกของห้องในวันทำการ (ตามนัด) เริ่มตรงเวลา
  const byRD={};cs.forEach(c=>{if(c.type!=='elective'||c.status!=='done')return;const k=c.date+'|'+c.room;(byRD[k]=byRD[k]||[]).push(c)});
  let fcN=0,fcOk=0;Object.values(byRD).forEach(a=>{if(isWorkday(a[0].date,S)){a.sort((x,y)=>x.start-y.start);fcN++;if(a[0].start<=fcBy)fcOk++}});
  // เวลาเปลี่ยนเคส
  let toSum=0,toN=0,toOver=0;
  const byRDall={};cs.forEach(c=>{if(c.status!=='done')return;const k=c.date+'|'+c.room;(byRDall[k]=byRDall[k]||[]).push(c)});
  Object.values(byRDall).forEach(a=>{a.sort((x,y)=>x.start-y.start);for(let i=1;i<a.length;i++){const g=a[i].start-a[i-1].end;if(g>=0&&g<=300){toSum+=g;toN++;if(g>st.turnoverMax)toOver++}}});
  // การใช้ห้อง (ในเวลาราชการ วันทำการ)
  const wd=[...new Set(cs.map(c=>c.date))].filter(d=>isWorkday(d,S));
  let usedMin=0;cs.forEach(c=>{if(c.status!=='done'||!isWorkday(c.date,S))return;usedMin+=Math.max(0,Math.min(c.end,wE)-Math.max(c.start,wS))});
  const cap=wd.length*(wE-wS)*Math.min(7,st.rooms);
  const tgtN=cs.filter(c=>c.status==='done'&&c.timeout!=null),abxN=cs.filter(c=>c.status==='done'&&c.abx!=null);
  const schedTotal=cs.filter(c=>c.type==='elective').length;
  return {...sm,
    firstCase:{n:fcN,ok:fcOk,rate:ratio(fcOk*100,fcN)},
    cancel:{n:sm.cancelled,of:schedTotal,rate:ratio(sm.cancelled*100,schedTotal)},
    turnover:{avg:ratio(toSum,toN),n:toN,over:toOver},
    util:{rate:ratio(usedMin*100,cap),used:usedMin,cap},
    timeout:{n:tgtN.length,ok:tgtN.filter(c=>c.timeout).length,rate:ratio(tgtN.filter(c=>c.timeout).length*100,tgtN.length)},
    abx:{n:abxN.length,ok:abxN.filter(c=>c.abx).length,rate:ratio(abxN.filter(c=>c.abx).length*100,abxN.length)},
    rates:{reop:ratio(sm.reop*100,sm.done),ssi:ratio(sm.ssi*100,sm.done),died:ratio(sm.died*100,sm.done),count:ratio(sm.countBad*100,sm.done),icu:ratio(sm.icu*100,sm.done),emer:ratio(sm.emergency*100,sm.done)}};
}

/* ----- วันทำการ / วันหยุด ----- */
function holidaySet(S){if(S._holKey!==S.settings.holidays){S._holKey=S.settings.holidays;S._hol=new Set((S.settings.holidays||'').split(/[\s,;]+/).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)))}return S._hol}
function dayType(date,S){const dw=parseYmd(date).getDay();if(holidaySet(S).has(date))return 'holiday';if(dw===0||dw===6)return 'weekend';return 'work'}
const isWorkday=(d,S)=>dayType(d,S)==='work';
const DAYTYPE_LABEL={work:'วันทำการ',weekend:'วันหยุดสุดสัปดาห์',holiday:'วันหยุดนักขัตฤกษ์'};

/* ----- OT รายบุคคล ----- */
function otMinutes(a,b,date,S){
  if(b<=a)return 0;
  if(dayType(date,S)!=='work')return b-a;
  const wS=toMin(S.settings.workStart),wE=toMin(S.settings.workEnd);
  return Math.max(0,Math.min(b,wS)-a)+Math.max(0,b-Math.max(a,wE));
}
function mergeIntervals(iv){
  iv=iv.slice().sort((x,y)=>x[0]-y[0]);const out=[];
  for(const x of iv){const l=out[out.length-1];if(l&&x[0]<=l[1])l[1]=Math.max(l[1],x[1]);else out.push([x[0],x[1]])}
  return out;
}
/* คืนค่า: Map(key=กลุ่ม|ชื่อ) -> {name,group,roles:Set,days:Map(date->{...}),cases:[...]}  */
function personStats(cs,S){
  const st=S.settings,P=new Map();
  cs.forEach(c=>{
    if(c.status!=='done')return;
    ROLE_KEYS.forEach(r=>{
      const name=(c[r]||'').trim();if(!name)return;
      const g=ROLE_GROUP[r],key=g+'|'+name;
      let p=P.get(key);if(!p){p={key,name,group:g,roles:new Set(),days:new Map()};P.set(key,p)}
      p.roles.add(r);
      const pad=g==='nurse'?st.padNurse:0;
      const a=c.start-pad,b=c.end+pad;
      let d=p.days.get(c.date);if(!d){d={date:c.date,iv:[],caseRows:[]};p.days.set(c.date,d)}
      d.iv.push([a,b]);
      const ot=otMinutes(a,b,c.date,S);
      d.caseRows.push({c,role:r,a,b,ot});
    });
  });
  const unit=Math.max(1,st.unit||30);
  P.forEach(p=>{
    p.dayList=[];let tot=0,otRaw=0,otCnt=0,otCases=0,caseCnt=0,amount=0;
    p.days.forEach(d=>{
      const m=mergeIntervals(d.iv);
      d.type=dayType(d.date,S);
      d.minutes=sum(m,x=>x[1]-x[0]);
      d.otRaw=sum(m,x=>otMinutes(x[0],x[1],d.date,S));
      d.otCounted=Math.floor(d.otRaw/unit)*unit;
      d.cases=new Set(d.caseRows.map(x=>x.c.id)).size;
      d.otCases=new Set(d.caseRows.filter(x=>x.ot>=unit).map(x=>x.c.id)).size;
      d.amount=st.mode[p.group]==='case'?d.otCases*st.rate[p.group]:(d.otCounted/60)*st.rate[p.group];
      d.first=m[0]?m[0][0]:0;d.last=m.length?m[m.length-1][1]:0;
      p.dayList.push(d);tot+=d.minutes;otRaw+=d.otRaw;otCnt+=d.otCounted;otCases+=d.otCases;caseCnt+=d.cases;amount+=d.amount;
    });
    p.dayList.sort((x,y)=>x.date<y.date?-1:1);
    p.minutes=tot;p.otRaw=otRaw;p.otCounted=otCnt;p.otCases=otCases;p.cases=caseCnt;p.amount=amount;
    p.roleText=[...p.roles].map(r=>ROLE_LABEL[r]).join(', ');
  });
  return [...P.values()];
}
