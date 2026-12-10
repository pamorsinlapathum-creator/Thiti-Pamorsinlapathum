/* ===== ข้อมูล: ค่าคงที่, ข้อมูลตัวอย่าง, นำเข้า CSV ===== */
const DEPTS = [
  {id:'gen',  name:'ศัลยกรรมทั่วไป',        w:22, em:.35, procs:[['ผ่าตัดไส้ติ่ง',50],['ตัดถุงน้ำดีผ่านกล้อง',85],['ซ่อมไส้เลื่อนขาหนีบ',65],['ผ่าตัดลำไส้ใหญ่',170],['ผ่าตัดเต้านม',90],['ผ่าตัดไทรอยด์',110]]},
  {id:'ortho',name:'ศัลยกรรมกระดูกและข้อ',   w:18, em:.35, procs:[['ดามกระดูกต้นขา (ORIF)',140],['เปลี่ยนข้อสะโพกบางส่วน',120],['เปลี่ยนข้อเข่าเทียม',150],['ดามกระดูกปลายแขน',90],['ส่องกล้องข้อเข่า',70]]},
  {id:'obgyn',name:'สูติ-นรีเวชกรรม',        w:17, em:.45, procs:[['ผ่าตัดคลอด',55],['ตัดมดลูกทางหน้าท้อง',130],['ผ่าตัดถุงน้ำรังไข่',75],['ผ่าตัดท้องนอกมดลูก',70]]},
  {id:'neuro',name:'ศัลยกรรมระบบประสาท',     w:5,  em:.40, procs:[['เปิดกะโหลกศีรษะ',220],['เจาะรูกะโหลกระบายเลือด',90],['ผ่าตัดกระดูกสันหลัง',180]]},
  {id:'uro',  name:'ศัลยกรรมยูโรวิทยา',      w:8,  em:.15, procs:[['ตัดต่อมลูกหมากผ่านท่อปัสสาวะ',90],['สลายนิ่วผ่านกล้อง',60],['ผ่าตัดไตหรือท่อไต',150]]},
  {id:'ent',  name:'โสต ศอ นาสิก',          w:7,  em:.10, procs:[['ตัดทอนซิล',45],['ผ่าตัดโพรงไซนัสผ่านกล้อง',100],['ผ่าตัดหูชั้นกลาง',120]]},
  {id:'eye',  name:'จักษุวิทยา',            w:9,  em:.05, procs:[['สลายต้อกระจกใส่เลนส์',25],['ผ่าตัดต้อเนื้อ',30],['ผ่าตัดจอประสาทตา',90]]},
  {id:'cvt',  name:'ศัลยกรรมหลอดเลือดและทรวงอก',w:3, em:.20, procs:[['สร้างเส้นฟอกไต (AV fistula)',80],['ใส่ท่อระบายทรวงอก/ผ่าตัดปอด',120],['ผ่าตัดหลอดเลือดแดงส่วนปลาย',150]]},
  {id:'peds', name:'กุมารศัลยกรรม',         w:3,  em:.30, procs:[['ซ่อมไส้เลื่อนในเด็ก',45],['ผ่าตัดไส้ติ่งในเด็ก',55],['ผ่าตัดลำไส้ในเด็ก',130]]},
  {id:'oral', name:'ทันตกรรม/ศัลยกรรมช่องปาก',w:4, em:.10, procs:[['ผ่าฟันคุดใต้การดมยา',60],['ผ่าตัดกระดูกขากรรไกร',150]]},
  {id:'plas', name:'ศัลยกรรมตกแต่ง',        w:4,  em:.15, procs:[['ปลูกถ่ายผิวหนัง',80],['ผ่าตัดแก้ไขแผลเป็น',70],['ซ่อมแซมบาดแผลซับซ้อน',95]]},
];
const ROSTER = { // วันในสัปดาห์ (1=จันทร์) -> ห้อง 1..7 -> รหัสแผนก
  1:['gen','ortho','obgyn','eye','uro','ent','gen'],
  2:['gen','ortho','neuro','eye','obgyn','plas','ortho'],
  3:['gen','ortho','uro','ent','obgyn','cvt','oral'],
  4:['gen','ortho','peds','eye','obgyn','neuro','gen'],
  5:['gen','ortho','uro','ent','obgyn','plas','ortho'],
};
const ANES = ['GA','SA (ฉีดยาชาไขสันหลัง)','Regional block','Local/MAC'];
const OUTCOMES = {home:'กลับบ้านวันเดียวกัน',ward:'กลับหอผู้ป่วยปกติ',icu:'ย้ายเข้า ICU หลังผ่าตัด',reop:'ผ่าตัดซ้ำภายใน 48 ชม.',died:'เสียชีวิตภายใน 24 ชม.'};
const OUT_COLOR = {home:'var(--c6)',ward:'var(--c1)',icu:'var(--c3)',reop:'var(--c5)',died:'var(--bad)'};
const ADVERSE = [
  ['bleed','เสียเลือดมากกว่าที่คาด/ต้องให้เลือด',.30],['ssi','ติดเชื้อแผลผ่าตัด (SSI)',.18],['count','นับเครื่องมือ/ผ้าซับไม่ตรง',.07],
  ['anes','ภาวะแทรกซ้อนจากการระงับความรู้สึก',.12],['hypo','อุณหภูมิกายต่ำ (Hypothermia)',.12],['equip','อุปกรณ์/เครื่องมือขัดข้อง',.08],
  ['allergy','แพ้ยาหรือแพ้เลือด',.05],['fall','ผู้ป่วยพลัดตกหรือบาดเจ็บจากการจัดท่า',.04],['wrong','ผ่าตัดผิดข้าง/ผิดตำแหน่ง/ผิดคน (Never event)',0]];
const ADV_NAME = Object.fromEntries(ADVERSE.map(a=>[a[0],a[1]]));
const SEV = {1:'ต่ำ',2:'ปานกลาง',3:'สูง'};
const CANCEL_REASONS = ['ผู้ป่วยไม่พร้อม/มีโรคร่วมต้องปรับยา','ผู้ป่วยไม่มาตามนัด','เวลาห้องผ่าตัดไม่พอ','เตียง ICU เต็ม','เครื่องมือ/วัสดุไม่พร้อม','แพทย์ติดภารกิจฉุกเฉิน','ผู้ป่วยขอเลื่อน'];
const ROLE_LABEL = {surgeon:'ศัลยแพทย์',anesDoc:'วิสัญญีแพทย์',anesNurse:'วิสัญญีพยาบาล',scrub:'พยาบาลส่งเครื่องมือ',circ:'พยาบาลช่วยรอบนอก'};
const ROLE_GROUP = {surgeon:'doctor',anesDoc:'doctor',anesNurse:'nurse',scrub:'nurse',circ:'nurse'};
const GROUP_LABEL = {doctor:'แพทย์',nurse:'พยาบาล'};
const ROLE_KEYS = ['surgeon','anesDoc','anesNurse','scrub','circ'];

const DEFAULT_HOLIDAYS = ['2025-01-01','2025-02-12','2025-04-07','2025-04-14','2025-04-15','2025-04-16','2025-05-01','2025-05-05','2025-05-09','2025-05-12','2025-06-03','2025-07-10','2025-07-11','2025-07-28','2025-08-12','2025-10-13','2025-10-23','2025-12-05','2025-12-10','2025-12-31',
  '2026-01-01','2026-03-03','2026-04-06','2026-04-13','2026-04-14','2026-04-15','2026-05-01','2026-05-04','2026-06-01','2026-06-03','2026-07-28','2026-07-29','2026-07-30','2026-08-12','2026-10-13','2026-10-23','2026-12-07','2026-12-10','2026-12-31'];

const DEFAULT_SETTINGS = {
  workStart:'08:30', workEnd:'16:30', rooms:8, firstCaseBy:'09:00', turnoverMax:90,
  unit:30,                         // ปัดเศษเวลาลงเป็นช่วง (นาที)
  mode:{doctor:'case', nurse:'hour'},// วิธีคิดเงิน: hour = ต่อชั่วโมง, case = ต่อเคสที่มีเวลานอกเวลา
  rate:{doctor:500, nurse:100},     // บาท (ค่าสมมติ)
  padNurse:0,                       // นาทีเตรียม/เก็บห้องต่อเคสของพยาบาล
  holidays:DEFAULT_HOLIDAYS.join('\n'),
  hospital:'โรงพยาบาลอุตรดิตถ์', unit_name:'กลุ่มงาน/งานห้องผ่าตัด',
  targets:{firstCase:85, cancel:5, reop:1, ssi:1, timeout:98, abx:90, util:75, count:0.2, died:0.5},
};

/* ----- ตัวช่วยพื้นฐาน ----- */
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pad2=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const parseYmd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const hm=min=>pad2(Math.floor(min/60)%24)+':'+pad2(Math.round(min)%60);
const toMin=s=>{const m=/^(\d{1,2})[:.](\d{2})/.exec(String(s||'').trim());return m?(+m[1])*60+(+m[2]):NaN};
const deptByName=Object.fromEntries(DEPTS.map(d=>[d.name,d]));

/* ----- สร้างข้อมูลตัวอย่าง (ค่าคงที่ ผลเหมือนเดิมทุกครั้ง) ----- */
function generateSample(){
  const rnd=mulberry(20261206);
  const R=(a,b)=>a+rnd()*(b-a), RI=(a,b)=>Math.floor(R(a,b+1)), pick=a=>a[Math.floor(rnd()*a.length)];
  const pickW=(items,wf)=>{const t=items.reduce((s,x)=>s+wf(x),0);let r=rnd()*t;for(const x of items){r-=wf(x);if(r<=0)return x}return items[items.length-1]};
  const mF=['สมชาย','วิชัย','ประเสริฐ','อนุชา','กฤษดา','ธีรพงษ์','สุรศักดิ์','ณัฐพล','ปิยะ','พิชิต','รังสรรค์','วีระ','อดิศักดิ์','ชาญชัย','นันทวัฒน์','เกรียงไกร','สมพงษ์','ธนากร','ภูวนาท','จิรายุ'];
  const fF=['สุดา','วิภา','นภา','กาญจนา','อรุณี','ศิริพร','ปราณี','จันทร์เพ็ญ','พรทิพย์','รัตนา','สุกัญญา','ลดาวัลย์','มาลี','อัญชลี','เบญจมาศ','ขวัญใจ','พิมพ์ใจ','ชลธิชา','วราภรณ์','สมใจ','นิภาพร','อารีย์','ทิพย์วรรณ','กมลชนก'];
  const sn=['ใจดี','สุขสวัสดิ์','แก้วมณี','ทองสุข','บุญเรือง','ศรีสุวรรณ','พงษ์ไทย','รุ่งเรือง','ชัยมงคล','วงศ์ษา','อินทรีย์','คำภีร์','ปัญญา','เพชรรัตน์','สายทอง','บัวผัน','มั่นคง','กล้าหาญ','เจริญผล','สิงห์คำ','ดวงดี','พรหมมา','ขันทอง','นาคสุข'];
  const used=new Set();
  const mkName=(pre,pool)=>{let n;do{n=pre+pick(pool)+' '+pick(sn)}while(used.has(n));used.add(n);return n};
  const doctors={};DEPTS.forEach(d=>{const k=Math.max(2,Math.round(d.w/6));doctors[d.id]=Array.from({length:k},()=>mkName(rnd()<.6?'นพ.':'พญ.',rnd()<.6?mF:fF))});
  const anesDocs=Array.from({length:6},()=>mkName(rnd()<.5?'นพ.':'พญ.',rnd()<.5?mF:fF));
  const anesNurses=Array.from({length:12},()=>mkName('พว.',fF));
  const nurses=Array.from({length:30},()=>mkName('พว.',fF));
  const cases=[];let seq=0;
  const _t=new Date(),today=new Date(_t.getFullYear(),_t.getMonth(),_t.getDate()),base=new Date(2026,11,6),cap=new Date(2027,11,31);
  const start=new Date(2025,0,1), end=today>cap?cap:today>base?today:base;
  const hol=new Set(DEFAULT_HOLIDAYS);
  for(let d=new Date(start);d<=end;d.setDate(d.getDate()+1)){
    const ds=ymd(d), dow=d.getDay(), weekday=dow>=1&&dow<=5&&!hol.has(ds);
    const occ={};for(let r=1;r<=8;r++)occ[r]=[];
    const free=(r,a,b)=>occ[r].every(x=>b<=x[0]||a>=x[1]);
    const dayRand=(arr,n)=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};
    // ทีมเวรนอกเวลาของวัน
    const onCall={surgeons:{},anesDoc:pick(anesDocs),anesNurse:dayRand(anesNurses,2),scrub:dayRand(nurses,3),circ:dayRand(nurses,3)};
    const add=(c)=>{cases.push(c);if(c.status==='done')occ[+c.room.slice(2)].push([c.start,c.end])};
    const mk=(o)=>{const dp=o.dept;const [pn,pm]=pick(dp.procs);let dur=Math.max(15,Math.round(pm*R(.65,1.5)/5)*5);
      const asa=o.type==='emergency'?pickW([1,2,3,4,5],x=>[.12,.3,.33,.2,.05][x-1]):pickW([1,2,3,4],x=>[.3,.45,.22,.03][x-1]);
      let anes=dp.id==='eye'?pickW(ANES,a=>a==='Local/MAC'?8:1):dp.id==='obgyn'&&/คลอด/.test(pn)?pickW(ANES,a=>a.startsWith('SA')?8:a==='GA'?2:.2):dp.id==='ortho'?pickW(ANES,a=>a==='GA'?4:a.startsWith('SA')?4:3):pickW(ANES,a=>a==='GA'?8:a.startsWith('SA')?1.5:a==='Local/MAC'?1.2:1);
      return {pn,dur,asa,anes}};
    // ผ่าตัดตามนัด (elective)
    if(weekday){
      const ros=ROSTER[dow];
      for(let r=1;r<=7;r++){
        const dp=DEPTS.find(x=>x.id===ros[r-1]);
        const sur=pick(doctors[dp.id]),ad=pick(anesDocs),an=pick(anesNurses),sc=pick(nurses),ci=pick(nurses.filter(n=>n!==sc));
        let t=510+Math.round(R(-5,28)/5)*5, n=0;
        const target=pickW([3,4,5,6],x=>x===4?4:x===5?3:2);
        while(n<target+(dp.id==='eye'?5:0)&&t<905){
          const m=mk({dept:dp,type:'elective'});
          const cancelled=rnd()<.045;
          const a=t,b=t+(dp.id==='eye'?Math.min(m.dur,40):m.dur);
          const c={id:'OR'+(++seq),date:ds,room:'OR'+r,dept:dp.name,proc:m.pn,type:'elective',anes:m.anes,asa:m.asa,start:a,end:cancelled?a:b,status:cancelled?'cancelled':'done',cancel:cancelled?pick(CANCEL_REASONS):'',outcome:'',adverse:[],surgeon:sur,anesDoc:ad,anesNurse:an,scrub:sc,circ:ci};
          add(c);n++;t=b+RI(20,45);
          if(cancelled)t=a+RI(5,15);
        }
      }
    }
    // ผ่าตัดฉุกเฉิน
    const em=weekday?RI(3,9):RI(2,8);
    for(let k=0;k<em;k++){
      const dp=pickW(DEPTS,x=>x.w*x.em);
      let h=pickW([...Array(24).keys()],x=>x<6?.5:x<8?.7:x<17?1.4:x<22?1.6:1);
      let t=h*60+RI(0,59);
      const m=mk({dept:dp,type:'emergency'});let dur=Math.round(m.dur*R(.9,1.3));
      let room=0;
      for(let tries=0;tries<8&&!room;tries++){
        if(t+dur>1435)dur=Math.max(0,1435-t);
        for(const r of [8,7,6,5,4]){if(free(r,t,t+dur)){room=r;break}}
        if(!room)t=Math.min(1400,t+RI(30,60));
      }
      if(!room)continue;
      if(t+dur>1435)dur=1435-t;
      if(dur<15)continue;
      const si=onCall.surgeons[dp.id]||(onCall.surgeons[dp.id]=pick(doctors[dp.id]));
      const j=RI(0,1);
      add({id:'OR'+(++seq),date:ds,room:'OR'+room,dept:dp.name,proc:m.pn,type:'emergency',anes:m.anes,asa:m.asa,start:t,end:t+dur,status:'done',cancel:'',outcome:'',adverse:[],surgeon:si,anesDoc:onCall.anesDoc,anesNurse:onCall.anesNurse[j],scrub:onCall.scrub[j],circ:onCall.circ[1-j]});
    }
  }
  // เติมข้อมูลของวันนี้: 7 แผนกหลักมีเคสในเวลาอย่างน้อย 5 และนอกเวลาประมาณ 3 (ใช้ตัวสุ่มแยก ไม่กระทบข้อมูลวันอื่น)
  const todayStr0=ymd(today),nowMin0=_t.getHours()*60+_t.getMinutes();
  if(ymd(end)===todayStr0){
    const r2=mulberry(20261207),R2=(x,y)=>x+r2()*(y-x),RI2=(x,y)=>Math.floor(R2(x,y+1)),pick2=arr=>arr[Math.floor(r2()*arr.length)];
    const live=cases.filter(c=>c.date===todayStr0&&c.status==='done'&&c.start<=nowMin0);
    const busy=live.map(c=>({r:+c.room.slice(2),a:c.start,b:c.end}));
    const isIn=c=>c.start>=510&&c.start<990;
    const place=(lo,hi,dur)=>{for(let k=0;k<600;k++){const t=Math.round(R2(lo,hi-dur)/5)*5,r=1+Math.floor(r2()*8);
      if(t<0||t+dur>1435)continue;
      if(busy.every(x=>x.r!==r||t+dur+5<=x.a||t>=x.b+5)){busy.push({r,a:t,b:t+dur});return {r,t}}}
      for(let r=1;r<=8;r++)for(let t=lo;t+dur<=Math.min(hi,1435);t+=5)if(busy.every(x=>x.r!==r||t+dur+5<=x.a||t>=x.b+5)){busy.push({r,a:t,b:t+dur});return {r,t}}
      return null};
    const ocStaff={};
    ['gen','plas','cvt','peds','ortho','ent','obgyn'].forEach(id=>{
      const dp=DEPTS.find(x=>x.id===id),mine=live.filter(c=>c.dept===dp.name&&c.type!=='cancelled');
      const needIn=Math.max(0,5-mine.filter(isIn).length),needOut=Math.max(0,3-mine.filter(c=>!isIn(c)).length);
      const oc=ocStaff[id]=pick2(doctors[id]);
      for(let i=0;i<needIn+needOut;i++){
        const inH=i<needIn,[pn,pm]=pick2(dp.procs);
        const dur=Math.max(20,Math.min(inH?65:150,Math.round(pm*R2(.55,.9)/5)*5));
        let lo,hi;if(inH){lo=510;hi=990}else{const m=pick2([[0,510],[990,1440],[990,1440]]);lo=m[0];hi=m[1]}
        const p=place(lo,hi,dur);if(!p)continue;
        const sc=pick2(nurses),ci=pick2(nurses.filter(n=>n!==sc)),j=RI2(0,1);
        cases.push({id:'OR'+(++seq),date:todayStr0,room:'OR'+p.r,dept:dp.name,proc:pn,type:inH?'elective':'emergency',
          anes:dp.id==='obgyn'&&/คลอด/.test(pn)?'SA (ฉีดยาชาไขสันหลัง)':dp.id==='ortho'?pick2(['GA','SA (ฉีดยาชาไขสันหลัง)','Regional block']):'GA',
          asa:inH?pick2([1,2,2,3]):pick2([2,3,3,4]),start:p.t,end:p.t+dur,status:'done',cancel:'',outcome:'',adverse:[],
          surgeon:inH?pick2(doctors[id]):oc,anesDoc:pick2(anesDocs),anesNurse:pick2(anesNurses),scrub:sc,circ:ci,_fix:true});
      }
    });
  }
  // ผลการผ่าตัด, อุบัติการณ์, ตัวชี้วัดคุณภาพ
  cases.forEach(c=>{
    c.hn='6'+String(RI(100000,999999));
    if(c.status!=='done'){c.timeout=null;c.abx=null;c.countOk=null;return}
    const e=c.type==='emergency', hi=c.asa>=4;
    const long=c.end-c.start>180;
    let p=rnd();
    const pDied=e?(hi?.045:.006):(hi?.01:.0008), pReop=e?.014:.006, pIcu=(e?.09:.025)+(hi?.12:0)+(long?.04:0);
    c.outcome=p<pDied?'died':p<pDied+pReop?'reop':p<pDied+pReop+pIcu?'icu':(c.anes==='Local/MAC'||c.end-c.start<45)&&!e&&rnd()<.7?'home':'ward';
    const pAdv=(e?.065:.032)+(long?.03:0)+(hi?.03:0);
    if(c.outcome==='reop'||rnd()<pAdv){
      const n=rnd()<.12?2:1;
      for(let i=0;i<n;i++){const a=pickW(ADVERSE,x=>x[2]);if(a[0]==='wrong')continue;if(c.adverse.some(z=>z.t===a[0]))continue;
        c.adverse.push({t:a[0],sev:c.outcome==='died'||c.outcome==='reop'?RI(2,3):pickW([1,2,3],x=>[.62,.32,.06][x-1])})}
      if(c.outcome==='reop'&&!c.adverse.length)c.adverse.push({t:'bleed',sev:3});
    }
    c.timeout=rnd()<(e?.955:.99);
    c.abx=/ผ่าตัดคลอด|ผ่าตัด|ตัด|ดาม|เปลี่ยน|เปิด/.test(c.proc)&&c.dept!=='จักษุวิทยา'?rnd()<(e?.88:.945):null;
    c.countOk=!c.adverse.some(z=>z.t==='count');
  });
  const nowMin=_t.getHours()*60+_t.getMinutes(),todayStr=ymd(today);
  const out=cases.filter(c=>c._fix||!(c.date===todayStr&&c.start>nowMin));out.forEach(c=>{delete c._fix});
  out.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.start-b.start);
  return out;
}

/* ----- นำเข้า/ส่งออก CSV ----- */
const CSV_FIELDS = [
  ['date','วันที่ผ่าตัด','วันที่|date|operation_date|วันที่ผ่าตัด'],['start','เวลาเริ่ม','เวลาเริ่ม|start|start_time|เริ่ม'],['end','เวลาเสร็จ','เวลาเสร็จ|end|end_time|เสร็จ'],
  ['room','ห้อง','ห้อง|room|or_room'],['dept','แผนก','แผนก|dept|department|ward'],['proc','หัตถการ','หัตถการ|ชื่อผ่าตัด|proc|operation_name'],['type','ประเภท','ประเภท|type|elective|ชนิด'],
  ['anes','การระงับความรู้สึก','การระงับความรู้สึก|anes|anesthesia'],['asa','ASA','asa|asa_class'],['status','สถานะ','สถานะ|status'],['cancel','เหตุผลยกเลิก','เหตุผลยกเลิก|cancel|cancel_reason'],
  ['outcome','ผลการผ่าตัด','ผลการผ่าตัด|outcome|result'],['adverse','ผลข้างเคียง','ผลข้างเคียง|adverse|complication'],['severity','ความรุนแรง(1-3)','ความรุนแรง|severity'],
  ['surgeon','ศัลยแพทย์','ศัลยแพทย์|surgeon|doctor'],['anesDoc','วิสัญญีแพทย์','วิสัญญีแพทย์|anesdoc|anesthesiologist'],['anesNurse','วิสัญญีพยาบาล','วิสัญญีพยาบาล|anesnurse|nurse_anesthetist'],
  ['scrub','พยาบาลส่งเครื่องมือ','พยาบาลส่งเครื่องมือ|scrub|scrub_nurse'],['circ','พยาบาลช่วยรอบนอก','พยาบาลช่วยรอบนอก|circ|circulating_nurse'],
  ['hn','HN','hn'],['timeout','Time out (1/0)','timeout|time_out'],['abx','ยาปฏิชีวนะก่อนผ่าตัดทัน (1/0)','abx|antibiotic'],['countOk','นับเครื่องมือตรง (1/0)','countok|count_ok'],
];
function parseCSV(text){
  const rows=[];let row=[],cur='',q=false;text=text.replace(/^﻿/,'');
  for(let i=0;i<text.length;i++){const ch=text[i];
    if(q){if(ch==='"'){if(text[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
    else if(ch==='"')q=true;
    else if(ch===','){row.push(cur);cur=''}
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cur);cur='';if(row.some(x=>x.trim()!==''))rows.push(row);row=[]}
    else cur+=ch}
  if(cur!==''||row.length){row.push(cur);if(row.some(x=>x.trim()!==''))rows.push(row)}
  return rows;
}
function csvEscape(v){v=v==null?'':String(v);return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function normDate(s){s=String(s||'').trim();let m=/^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);let y,mo,d;
  if(m){y=+m[1];mo=+m[2];d=+m[3]}else if((m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s))){d=+m[1];mo=+m[2];y=+m[3]}else return null;
  if(y>2400)y-=543;return y+'-'+pad2(mo)+'-'+pad2(d)}
const truthy=v=>{v=String(v==null?'':v).trim().toLowerCase();return v===''?null:['1','y','yes','true','ใช่','ทำ','ครบ','ตรง'].includes(v)};
function matchOutcome(v){v=String(v||'').trim();if(!v)return 'ward';for(const k in OUTCOMES){if(OUTCOMES[k]===v||k===v)return k}
  if(/icu/i.test(v))return 'icu';if(/ซ้ำ|reop/i.test(v))return 'reop';if(/เสียชีวิต|died|dead/i.test(v))return 'died';if(/บ้าน|home/i.test(v))return 'home';return 'ward'}
function matchAdverse(v){v=String(v||'').trim();if(!v||/^(ไม่มี|none|-|0)$/i.test(v))return [];
  return v.split(/[;|]/).map(x=>x.trim()).filter(Boolean).map(x=>{const f=ADVERSE.find(a=>a[0]===x||a[1]===x)||ADVERSE.find(a=>x.includes(a[1].slice(0,6)));return f?f[0]:'other:'+x})}
function importCases(text){
  const rows=parseCSV(text);if(rows.length<2)throw new Error('ไฟล์ไม่มีข้อมูล');
  const head=rows[0].map(h=>h.trim().toLowerCase());const idx={};
  CSV_FIELDS.forEach(([k,,al])=>{const names=al.split('|').map(s=>s.toLowerCase());const i=head.findIndex(h=>names.includes(h));if(i>=0)idx[k]=i});
  for(const k of ['date','start','dept'])if(!(k in idx))throw new Error('ไม่พบคอลัมน์ที่จำเป็น: '+CSV_FIELDS.find(f=>f[0]===k)[1]);
  const out=[];let bad=0;
  rows.slice(1).forEach((r,i)=>{
    const g=k=>k in idx?(r[idx[k]]||'').trim():'';
    const date=normDate(g('date')),s=toMin(g('start'));let e=toMin(g('end'));
    if(!date||isNaN(s)){bad++;return}
    if(isNaN(e))e=s;if(e<s)e+=1440;
    const stRaw=g('status');const cancelled=/ยกเลิก|cancel/i.test(stRaw)||(g('cancel')!==''&&e===s);
    const type=/ฉุกเฉิน|emerg|^e$/i.test(g('type'))?'emergency':'elective';
    const sev=Math.min(3,Math.max(1,+g('severity')||2));
    const adv=matchAdverse(g('adverse')).map(t=>({t,sev}));
    out.push({id:'IMP'+(i+1),date,start:s,end:e,room:g('room')||'-',dept:g('dept')||'ไม่ระบุแผนก',proc:g('proc'),type,anes:g('anes'),asa:+g('asa')||0,
      status:cancelled?'cancelled':'done',cancel:g('cancel'),outcome:cancelled?'':matchOutcome(g('outcome')),adverse:cancelled?[]:adv,
      surgeon:g('surgeon'),anesDoc:g('anesDoc'),anesNurse:g('anesNurse'),scrub:g('scrub'),circ:g('circ'),hn:g('hn'),
      timeout:cancelled?null:truthy(g('timeout')),abx:cancelled?null:truthy(g('abx')),countOk:cancelled?null:(truthy(g('countOk'))??!adv.some(a=>a.t==='count'))});
  });
  out.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.start-b.start);
  return {cases:out,bad};
}
function templateCSV(){
  const head=CSV_FIELDS.map(f=>f[1]).join(',');
  const ex=['2569-12-05','08:45','10:10','OR1','ศัลยกรรมทั่วไป','ตัดถุงน้ำดีผ่านกล้อง','ตามนัด','GA','2','','','กลับหอผู้ป่วยปกติ','','','นพ.ตัวอย่าง หนึ่ง','นพ.ตัวอย่าง สอง','พว.ตัวอย่าง หนึ่ง','พว.ตัวอย่าง สอง','พว.ตัวอย่าง สาม','6123456','1','1','1'];
  return '﻿'+head+'\n'+ex.map(csvEscape).join(',')+'\n';
}
