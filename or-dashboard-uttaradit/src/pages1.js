/* ===== หน้าจอ (1): ภาพรวม, รายวัน, ตามช่วงเวลา, ตามแผนก ===== */
const kpi=(l,v,d,cls)=>'<div class="card kpi '+(cls||'')+'"><span class="l">'+l+'</span><span class="v">'+v+'</span><span class="d">'+(d||'&nbsp;')+'</span></div>';
function table(heads,rows,o={}){
  if(!rows.length)return '<div class="empty">ไม่มีข้อมูลในช่วงที่เลือก</div>';
  return '<div class="tw" '+(o.maxh?'style="max-height:'+o.maxh+'px"':'')+'><table><thead><tr>'+heads.map(h=>'<th class="'+(h.n?'n':'')+'">'+h.t+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(r=>'<tr'+(r.attr?' '+r.attr:'')+'>'+r.cells.map((c,i)=>'<td class="'+(heads[i]&&heads[i].n?'n':'')+'">'+c+'</td>').join('')+'</tr>').join('')+'</tbody>'+(o.foot?'<tfoot><tr>'+o.foot.map((c,i)=>'<td class="'+(heads[i]&&heads[i].n?'n':'')+'">'+c+'</td>').join('')+'</tr></tfoot>':'')+'</table></div>';
}
const card=(title,hint,body,extra)=>'<section class="card '+(extra||'')+'"><h2>'+title+'</h2>'+(hint?'<div class="hint">'+hint+'</div>':'')+body+'</section>';
const deltaTxt=(cur,prev,inv)=>{if(!prev)return '';const d=(cur-prev)*100/prev;const good=inv?d<=0:d>=0;return '<span class="'+(good?'up':'dn')+'">'+(d>=0?'▲ ':'▼ ')+num(Math.abs(d),1)+'%</span> เทียบช่วงก่อนหน้า'};
const deptColor=name=>{const i=DEPTS.findIndex(d=>d.name===name);return CC(i<0?6:i)};
const statusPill=(v,target,higher,tol=.1)=>{if(v==null||isNaN(v))return '<span class="pill mute">ไม่มีข้อมูล</span>';const ok=higher?v>=target:v<=target;const near=higher?v>=target*(1-tol):v<=target*(1+tol)+0.0001;return ok?'<span class="pill good">ผ่านเป้า</span>':near?'<span class="pill warn">ใกล้เป้า</span>':'<span class="pill bad">ต่ำกว่าเป้า</span>'};

function autoGran(from,to){const n=(parseYmd(to)-parseYmd(from))/864e5+1;return n<=45?'day':n<=200?'week':'month'}
function scopeSeries(cs,from,to,g){
  const keys=bucketList(from,to,g),m=new Map(keys.map(k=>[k,[]]));
  cs.forEach(c=>{const k=bucketKey(c.date,g);if(m.has(k))m.get(k).push(c)});
  return keys.map(k=>({k,label:bucketLabel(k,g),cs:m.get(k)}));
}

/* ---------- ภาพรวม ---------- */
function pgOverview(S){
  const cs=S.scoped,sm=qualityStats(cs,S),prev=S.prevScoped?summarize(S.prevScoped,S):null;
  const days=Math.max(1,sm.days);
  let h='<div class="grid kpis">'+
    kpi('ผ่าตัดสำเร็จ (เคส)',num(sm.done),prev?deltaTxt(sm.done,prev.done):'')+
    kpi('เฉลี่ยต่อวันที่มีผ่าตัด',num(sm.perDay,1),'ใน '+num(sm.days)+' วัน')+
    kpi('ฉุกเฉิน',num(sm.rates.emer,1)+'%',num(sm.emergency)+' เคส')+
    kpi('เวลาผ่าตัดเฉลี่ย',num(sm.avgMin)+' นาที','รวม '+num(sm.minutes/60)+' ชม.')+
    kpi('ยกเลิกผ่าตัดตามนัด',num(sm.cancel.rate,1)+'%',num(sm.cancelled)+' เคส',sm.cancel.rate>S.settings.targets.cancel?'warn':'good')+
    kpi('ใช้ห้องในเวลาราชการ',num(sm.util.rate,1)+'%','เป้า ≥ '+S.settings.targets.util+'%',sm.util.rate>=S.settings.targets.util?'good':'warn')+
    kpi('ย้าย ICU หลังผ่าตัด',num(sm.rates.icu,1)+'%',num(sm.icu)+' เคส')+
    kpi('เคสที่มีผลข้างเคียง',num(ratio(sm.advCases*1000,sm.done),1),'ต่อ 1,000 เคส ('+num(sm.advCases)+' เคส)',sm.advCases?'warn':'good')+
  '</div>';
  const g=autoGran(S.range.from,S.range.to),ser=scopeSeries(cs.filter(c=>c.status==='done'),S.range.from,S.range.to,g);
  h+='<div class="grid g2">'+card('จำนวนผ่าตัด'+({day:'รายวัน',week:'รายสัปดาห์',month:'รายเดือน'}[g]),'แยกตามนัดและฉุกเฉิน',
    barChart({labels:ser.map(s=>s.label),series:[{name:'ตามนัด',values:ser.map(s=>s.cs.filter(c=>c.type==='elective').length),color:'var(--c1)'},{name:'ฉุกเฉิน',values:ser.map(s=>s.cs.filter(c=>c.type==='emergency').length),color:'var(--c5)'}],stacked:true,title:'จำนวนผ่าตัด',half:true}));
  const dep=DEPTS.map((d,i)=>({label:d.name,value:cs.filter(c=>c.status==='done'&&c.dept===d.name).length,color:CC(i)})).filter(x=>x.value).sort((a,b)=>b.value-a.value);
  const known=new Set(DEPTS.map(d=>d.name));const other=cs.filter(c=>c.status==='done'&&!known.has(c.dept));
  [...new Set(other.map(c=>c.dept))].forEach((n,i)=>dep.push({label:n,value:other.filter(c=>c.dept===n).length,color:CC(i+3)}));
  h+=card('สัดส่วนตามแผนก','ผ่าตัดสำเร็จในช่วงที่เลือก',donut(dep,{title:'สัดส่วนตามแผนก'}))+'</div>';
  // ความหนาแน่น วัน x ชั่วโมงเริ่มผ่าตัด
  const dows=[1,2,3,4,5,6,0],vals=dows.map(()=>Array(24).fill(0));
  cs.forEach(c=>{if(c.status!=='done')return;const dw=parseYmd(c.date).getDay();vals[dows.indexOf(dw)][Math.floor(c.start/60)%24]++});
  const roomsU={};for(let r=1;r<=S.settings.rooms;r++)roomsU['OR'+r]=0;
  const wS=toMin(S.settings.workStart),wE=toMin(S.settings.workEnd),wd=[...new Set(cs.map(c=>c.date))].filter(d=>isWorkday(d,S)).length;
  cs.forEach(c=>{if(c.status==='done'&&isWorkday(c.date,S)&&c.room in roomsU)roomsU[c.room]+=Math.max(0,Math.min(c.end,wE)-Math.max(c.start,wS))});
  const rb=Object.entries(roomsU).map(([k,v],i)=>({label:k,value:ratio(v*100,wd*(wE-wS)),text:num(ratio(v*100,wd*(wE-wS)),0)+'%',color:'var(--c1)'}));
  h+='<div class="grid g2">'+card('ช่วงเวลาที่เริ่มผ่าตัด','จำนวนเคสตามวันและชั่วโมงเริ่ม (สีเข้ม = มาก)',heatmap(dows.map(d=>TH_DOW_FULL[d]),[...Array(24).keys()].map(h=>pad2(h)),vals,{every:2,half:true,title:'ความหนาแน่นเวลาเริ่มผ่าตัด'}))+
    card('การใช้แต่ละห้อง','สัดส่วนเวลาใช้งานในเวลาราชการ (วันทำการ)',hbars(rb,{max:100}))+'</div>';
  h+=exportCard(S,false);
  return h;
}

/* ---------- ผ่าตัดรายวัน ---------- */
/* ---------- ผ่าตัดรายวัน: เลือกระดับสถิติ (วัน/สัปดาห์/เดือน/ไตรมาส/ปีงบประมาณ/ปีปฏิทิน) ---------- */
const DS_OPTS=[['day','รายวัน'],['week','รายสัปดาห์'],['month','รายเดือน'],['quarter','รายไตรมาส'],['fy','ปีงบประมาณ'],['year','ปี พ.ศ. (ปีปฏิทิน)']];
const lastOfMonth=(y,m)=>ymd(new Date(y,m,0));
function scopeRange(date,sc){
  const y=+date.slice(0,4),m=+date.slice(5,7);
  if(sc==='week'){const a=isoWeekStart(date);return [a,addDays(a,6)]}
  if(sc==='month')return [y+'-'+String(m).padStart(2,'0')+'-01',lastOfMonth(y,m)];
  if(sc==='quarter'){const qs=m>=10?10:m>=7?7:m>=4?4:1;return [y+'-'+String(qs).padStart(2,'0')+'-01',lastOfMonth(y,qs+2)]}
  if(sc==='fy'){const f=fyOf(date);return [(f-1)+'-10-01',f+'-09-30']}
  if(sc==='year')return [y+'-01-01',y+'-12-31'];
  return [date,date];
}
function scopeLabel(date,sc){
  const [a,b]=scopeRange(date,sc);
  if(sc==='week')return 'สัปดาห์ '+fmtDate(a)+' – '+fmtDate(b);
  if(sc==='month')return bucketLabel(bucketKey(date,'month'),'month');
  if(sc==='quarter'||sc==='fy')return bucketLabel(bucketKey(date,sc),sc);
  if(sc==='year')return 'ปี พ.ศ. '+(+date.slice(0,4)+543);
  return fmtDate(date);
}
function dailyStep(S,dir){
  const sc=S.dailyScope||'day';
  if(sc==='day'){S.daily=dir<0?maxStr(S.minDate,addDays(S.daily,-1)):(S.daily>=S.maxDate?S.maxDate:addDays(S.daily,1));return}
  const [a,b]=scopeRange(S.daily,sc);
  if(dir<0)S.daily=maxStr(S.minDate,addDays(a,-1));else S.daily=b>=S.maxDate?S.maxDate:addDays(b,1)>S.maxDate?S.maxDate:addDays(b,1);
}
function dailyScopeBar(S){
  const sc=S.dailyScope||'day';
  return '<div class="row"><span class="note">ระดับสถิติ</span><div class="seg" role="group" aria-label="ระดับสถิติ">'+DS_OPTS.map(x=>'<button data-ds="'+x[0]+'" aria-pressed="'+(sc===x[0])+'">'+x[1]+'</button>').join('')+'</div></div>';
}
function pgDailyScope(S,sc){
  const [a,b]=scopeRange(S.daily,sc),to=b>S.maxDate?S.maxDate:b,from=a<S.minDate?S.minDate:a;
  const cs=S.all.filter(c=>c.date>=from&&c.date<=to&&(S.dept==='all'||c.dept===S.dept));
  const sm=summarize(cs,S);
  const ot=cs.filter(c=>c.status==='done'&&otMinutes(c.start,c.end,c.date,S)>0).length;
  const sub={week:'day',month:'day',quarter:'week',fy:'month',year:'month'}[sc],subL={day:'วัน',week:'สัปดาห์',month:'เดือน'}[sub];
  const ser=scopeSeries(cs,from,to,sub);
  const nav='<div class="card row sp"><div class="row"><button class="btn ghost sm" data-act="dayprev">◀ ก่อนหน้า</button><input type="date" id="dailyDate" value="'+S.daily+'" min="'+S.minDate+'" max="'+S.maxDate+'" aria-label="เลือกวันที่อ้างอิง"><button class="btn ghost sm" data-act="daynext">ถัดไป ▶</button><button class="btn ghost sm" data-act="daylast">ล่าสุด</button></div>'+dailyScopeBar(S)+
    '<div><b>'+esc(scopeLabel(S.daily,sc))+'</b> '+(sc==='week'&&to===b?'':'<span class="pill mute">'+fmtDate(from)+' – '+fmtDate(to)+(to<b?' (ถึงวันที่มีข้อมูลล่าสุด)':'')+'</span>')+'</div></div>';
  let h=nav+'<div class="grid kpis">'+kpi('ผ่าตัดสำเร็จ',num(sm.done)+' เคส','ตามนัด '+sm.elective+' · ฉุกเฉิน '+sm.emergency)+kpi('ยกเลิก',num(sm.cancelled),'เคสตามนัดที่ไม่ได้ผ่า',sm.cancelled?'warn':'')+
    kpi('เวลาผ่าตัดรวม',hrs(sm.minutes)+' ชม.','เฉลี่ย '+num(sm.avgMin)+' นาที/เคส')+kpi('เฉลี่ยต่อวัน',num(sm.perDay,1)+' เคส','เคสที่เกี่ยวข้องนอกเวลา '+num(ot))+
    kpi('ย้าย ICU / ผ่าตัดซ้ำ',sm.icu+' / '+sm.reop,'เสียชีวิต '+sm.died,sm.died?'bad':'')+kpi('ผลข้างเคียง',num(sm.advCases)+' เคส','จาก '+sm.done+' เคส',sm.advCases?'warn':'good')+'</div>';
  h+=card('จำนวนเคสผ่าตัดแยกราย'+subL,esc(scopeLabel(S.daily,sc)),
    barChart({labels:ser.map(s=>s.label),series:[{name:'ตามนัด',values:ser.map(s=>s.cs.filter(c=>c.status==='done'&&c.type==='elective').length),color:'var(--c1)'},{name:'ฉุกเฉิน',values:ser.map(s=>s.cs.filter(c=>c.status==='done'&&c.type==='emergency').length),color:'var(--c5)'}],stacked:true,title:'จำนวนเคสแยกราย'+subL}));
  const mrow=(label,x)=>{const m=summarize(x,S);return {cells:[label,num(m.done),num(m.elective),num(m.emergency),num(m.cancelled),num(hrs(m.minutes),1),num(m.icu),num(m.reop),num(m.died),num(m.advCases)]}};
  const heads=t=>[{t},{t:'สำเร็จ',n:1},{t:'ตามนัด',n:1},{t:'ฉุกเฉิน',n:1},{t:'ยกเลิก',n:1},{t:'ชม.ผ่าตัด',n:1},{t:'ย้าย ICU',n:1},{t:'ผ่าตัดซ้ำ',n:1},{t:'เสียชีวิต',n:1},{t:'มีผลข้างเคียง',n:1}];
  const depts=[...new Set(cs.map(c=>c.dept))].sort((x,y)=>cs.filter(c=>c.dept===y).length-cs.filter(c=>c.dept===x).length);
  h+=card('สรุปแยกตามแผนก',esc(scopeLabel(S.daily,sc)),depts.length?table(heads('แผนก'),depts.map(d=>mrow(esc(d),cs.filter(c=>c.dept===d))),{foot:mrow('รวม',cs).cells}):'<div class="empty">ไม่มีข้อมูลผ่าตัดในช่วงนี้</div>');
  h+=card('สรุปแยกราย'+subL,'ใหม่สุดอยู่บน',table(heads('ช่วงเวลา'),ser.slice().reverse().map(s=>mrow(esc(s.label),s.cs)),{maxh:420,foot:mrow('รวม',cs).cells}));
  return h;
}

function pgDaily(S){
  const dsc=S.dailyScope||'day';if(dsc!=='day')return pgDailyScope(S,dsc);
  const date=S.daily,cs=S.all.filter(c=>c.date===date&&(S.dept==='all'||c.dept===S.dept));
  const sm=summarize(cs,S),dt=dayType(date,S);
  const ot=cs.filter(c=>c.status==='done'&&otMinutes(c.start,c.end,date,S)>0).length;
  let h='<div class="card row sp"><div class="row"><button class="btn ghost sm" data-act="dayprev" aria-label="วันก่อนหน้า">◀ วันก่อน</button>'+
    '<input type="date" id="dailyDate" value="'+date+'" min="'+S.minDate+'" max="'+S.maxDate+'" aria-label="เลือกวันที่"><button class="btn ghost sm" data-act="daynext">วันถัดไป ▶</button><button class="btn ghost sm" data-act="daylast">วันล่าสุด</button></div>'+dailyScopeBar(S)+
    '<div><b>'+TH_DOW_FULL[parseYmd(date).getDay()]+'ที่ '+fmtDate(date,true)+'</b> <span class="pill '+(dt==='work'?'mute':'warn')+'">'+DAYTYPE_LABEL[dt]+'</span></div></div>';
  h+='<div class="grid kpis">'+kpi('ผ่าตัดสำเร็จ',num(sm.done)+' เคส','ตามนัด '+sm.elective+' · ฉุกเฉิน '+sm.emergency)+kpi('ยกเลิก',num(sm.cancelled),'เคสตามนัดที่ไม่ได้ผ่า',sm.cancelled?'warn':'')+
    kpi('เวลาผ่าตัดรวม',hrs(sm.minutes)+' ชม.','เฉลี่ย '+num(sm.avgMin)+' นาที/เคส')+kpi('เคสที่เกี่ยวข้องนอกเวลา',num(ot),'มีเวลาอยู่นอกเวลาราชการ')+
    kpi('ย้าย ICU / ผ่าตัดซ้ำ',sm.icu+' / '+sm.reop,'เสียชีวิต '+sm.died,sm.died?'bad':'')+kpi('ผลข้างเคียง',num(sm.advCases)+' เคส','จาก '+sm.done+' เคส',sm.advCases?'warn':'good')+'</div>';
  h+=card('ไทม์ไลน์การใช้ห้อง','แต่ละแถวคือห้องผ่าตัด สีคือแผนก',cs.length?gantt(cs,S):'<div class="empty">วันนี้ไม่มีข้อมูลผ่าตัด</div>');
  const rows=cs.map(c=>({attr:'class="click" data-case="'+esc(c.id)+'"',cells:[hm(c.start)+'–'+(c.status==='done'?hm(c.end):'-'),esc(c.room),'<i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:'+deptColor(c.dept)+';margin-right:6px"></i>'+esc(c.dept),esc(c.proc),typeLabel(c),esc(c.surgeon),c.status==='cancelled'?'<span class="pill mute">ยกเลิก</span> '+esc(c.cancel):esc(OUTCOMES[c.outcome]||c.outcome),c.adverse.length?'<span class="pill warn">'+c.adverse.length+'</span>':'']}));
  h+=card('รายการผ่าตัดของวัน','คลิกที่แถวเพื่อดูรายละเอียดทีมและตัวชี้วัด',table([{t:'เวลา'},{t:'ห้อง'},{t:'แผนก'},{t:'หัตถการ'},{t:'ประเภท'},{t:'ศัลยแพทย์'},{t:'ผล'},{t:'เหตุการณ์'}],rows,{maxh:420}));
  return h;
}

/* ---------- สถิติตามช่วงเวลา ---------- */
function pgPeriod(S){
  const P=S.period,g=P.g;
  const to=S.maxDate;let from=S.minDate;
  const span={day:60,week:182,month:548}[g];if(span)from=maxStr(S.minDate,addDays(to,-span+1));
  const base=S.all.filter(c=>S.dept==='all'||c.dept===S.dept);
  const ser=scopeSeries(base.filter(c=>c.date>=from&&c.date<=to),from,to,g);
  const by=P.by;let series;
  const done=s=>s.cs.filter(c=>c.status==='done');
  if(P.metric==='hours'){series=[{name:'ชั่วโมงผ่าตัดรวม',values:ser.map(s=>sum(s.cs,caseMin)/60),color:'var(--c2)'}]}
  else if(by==='type')series=[{name:'ตามนัด',values:ser.map(s=>done(s).filter(c=>c.type==='elective').length),color:'var(--c1)'},{name:'ฉุกเฉิน',values:ser.map(s=>done(s).filter(c=>c.type==='emergency').length),color:'var(--c5)'}];
  else if(by==='dept')series=DEPTS.map((d,i)=>({name:d.name,values:ser.map(s=>done(s).filter(c=>c.dept===d.name).length),color:CC(i)})).filter(s=>sum(s.values)>0);
  else series=[{name:'ผ่าตัดสำเร็จ',values:ser.map(s=>done(s).length),color:'var(--c1)'}];
  const gl={day:'วัน',week:'สัปดาห์',month:'เดือน',fy:'ปีงบประมาณ',year:'ปีปฏิทิน'}[g];
  let ser2=ser;if(g==='fy'||g==='year'){ser2=scopeSeries(base,S.minDate,S.maxDate,g);const keys=ser2;series=series.map(x=>x);
    // คำนวณซ้ำสำหรับระดับปี
    if(P.metric==='hours')series=[{name:'ชั่วโมงผ่าตัดรวม',values:ser2.map(s=>sum(s.cs,caseMin)/60),color:'var(--c2)'}];
    else if(by==='type')series=[{name:'ตามนัด',values:ser2.map(s=>done(s).filter(c=>c.type==='elective').length),color:'var(--c1)'},{name:'ฉุกเฉิน',values:ser2.map(s=>done(s).filter(c=>c.type==='emergency').length),color:'var(--c5)'}];
    else if(by==='dept')series=DEPTS.map((d,i)=>({name:d.name,values:ser2.map(s=>done(s).filter(c=>c.dept===d.name).length),color:CC(i)})).filter(s=>sum(s.values)>0);
    else series=[{name:'ผ่าตัดสำเร็จ',values:ser2.map(s=>done(s).length),color:'var(--c1)'}];}
  const segG=['day','week','month','fy','year'],segL=['รายวัน','รายสัปดาห์','รายเดือน','ปีงบประมาณ','ปีปฏิทิน'];
  let h='<div class="card row sp"><div class="row"><span class="note">ระดับ</span><div class="seg" role="group" aria-label="ระดับเวลา">'+segG.map((k,i)=>'<button data-per="'+k+'" aria-pressed="'+(g===k)+'">'+segL[i]+'</button>').join('')+'</div></div>'+
    '<div class="row"><span class="note">แสดง</span><div class="seg" role="group" aria-label="ตัวชี้วัด"><button data-pm="cases" aria-pressed="'+(P.metric==='cases')+'">จำนวนเคส</button><button data-pm="hours" aria-pressed="'+(P.metric==='hours')+'">ชั่วโมงผ่าตัด</button></div>'+
    (P.metric==='cases'?'<span class="note">แยกตาม</span><div class="seg" role="group" aria-label="แยกตาม"><button data-pb="none" aria-pressed="'+(by==='none')+'">รวม</button><button data-pb="type" aria-pressed="'+(by==='type')+'">ประเภท</button><button data-pb="dept" aria-pressed="'+(by==='dept')+'">แผนก</button></div>':'')+'</div></div>';
  h+=card('จำนวน'+(P.metric==='hours'?'ชั่วโมงผ่าตัด':'เคสผ่าตัด')+'แยกราย'+gl,({day:'60 วันล่าสุด',week:'26 สัปดาห์ล่าสุด',month:'18 เดือนล่าสุด',fy:'ทุกปีงบประมาณในข้อมูล (ต.ค.–ก.ย.)',year:'ทุกปีปฏิทินในข้อมูล'})[g]+' · ข้อมูลล่าสุดถึง '+fmtDate(S.maxDate)+(S.dept!=='all'?' · แผนก'+esc(S.dept):''),
    barChart({labels:ser2.map(s=>s.label),series,stacked:true,fmt:P.metric==='hours'?(v=>num(v)):undefined,title:'สถิติตามช่วงเวลา'}));
  const rows=ser2.slice().reverse().map(s=>{const m=summarize(s.cs,S);return {cells:[s.label,num(m.done),num(m.elective),num(m.emergency),num(m.cancelled),hrs(m.minutes),num(m.perDay,1),num(m.icu),num(m.reop),num(m.died),num(m.advCases)]}});
  const tot=summarize(ser2.flatMap(s=>s.cs),S);
  h+=summaryCard(S);
  return h;
}
const maxStr=(a,b)=>a>b?a:b;

/* ---------- ตารางสรุป (เลือกระดับเวลา + ส่งออก PDF/Excel/CSV) ---------- */
const SUM_G=[['day','รายวัน'],['week','รายสัปดาห์'],['month','รายเดือน'],['quarter','รายไตรมาส'],['fy','รายปีงบประมาณ'],['year','รายปีปฏิทิน']];
const sumGLabel=g=>(SUM_G.find(x=>x[0]===g)||[0,''])[1];
function sumGran(S){return S.sumG||autoGran(S.range.from,S.range.to)}
const SUM_HEAD=['ชม.ผ่าตัด'];
function summaryData(S,g,byDept){
  const cs=S.scoped,ser=scopeSeries(cs,S.range.from,S.range.to,g);
  const met=x=>{const m=summarize(x,S);return [m.done,m.elective,m.emergency,m.cancelled,Math.round(m.minutes/6)/10,Math.round(m.perDay*10)/10,m.icu,m.reop,m.died,m.advCases]};
  const mh=['สำเร็จ','ตามนัด','ฉุกเฉิน','ยกเลิก','ชม.ผ่าตัด','เฉลี่ย/วัน','ย้าย ICU','ผ่าตัดซ้ำ','เสียชีวิต','มีผลข้างเคียง'];
  let rows=[];
  if(!byDept)rows=ser.map(s=>[s.label].concat(met(s.cs)));
  else ser.forEach(s=>{const names=[...new Set([...DEPTS.map(d=>d.name),...s.cs.map(c=>c.dept)])];names.forEach(n=>{const x=s.cs.filter(c=>c.dept===n);if(x.length)rows.push([s.label,n].concat(met(x)))})});
  const total=byDept?['รวม','ทุกแผนก'].concat(met(cs)):['รวม'].concat(met(cs));
  return {lc:byDept?2:1,head:byDept?['ช่วงเวลา','แผนก'].concat(mh):['ช่วงเวลา'].concat(mh),rows,total,byDept:!!byDept};
}
const sumFmt=(r,lc)=>r.map((v,i)=>i<lc?v:(i-lc===5?num(v,1):i-lc===4?num(v,1):num(v)));
function exportBar(S,by){
  const g=sumGran(S);
  return '<div class="row sp" style="margin:6px 0 10px"><div class="row"><span class="note">ระดับการสรุปและการส่งออก</span><div class="seg" role="group" aria-label="ระดับการสรุป">'+
    SUM_G.map(x=>'<button data-tg="'+x[0]+'" aria-pressed="'+(g===x[0])+'">'+x[1]+'</button>').join('')+'</div></div>'+
    '<div class="row"><span class="note">ส่งออก</span><button class="btn sm" data-act="sumpdf"'+(by?' data-by="1"':'')+'>PDF</button><button class="btn sm" data-act="sumxlsx"'+(by?' data-by="1"':'')+'>Excel</button><button class="btn sm" data-act="sumcsv"'+(by?' data-by="1"':'')+'>CSV</button><button class="btn ghost sm" data-act="sumprev"'+(by?' data-by="1"':'')+'>ดูตัวอย่างก่อนพิมพ์</button></div></div>';
}
function exportCard(S,by){
  return card('ส่งออกข้อมูลสรุป'+(by?' (แยกตามแผนก)':''),'เลือกระดับ แล้วกดส่งออก · ช่วงที่เลือก '+fmtDate(S.range.from)+' – '+fmtDate(S.range.to)+(S.dept==='all'?' · ทุกแผนก':' · '+esc(S.dept)),exportBar(S,by));
}
function summaryCard(S){
  const g=sumGran(S),D=summaryData(S,g,false);
  const trs=D.rows.slice().reverse().map(r=>({cells:sumFmt(r,1)}));
  return card('ตารางสรุป',sumGLabel(g)+' · ช่วงที่เลือก '+fmtDate(S.range.from)+' – '+fmtDate(S.range.to)+(S.dept==='all'?' · ทุกแผนก':' · '+esc(S.dept))+' (ใหม่สุดอยู่บน)',
    exportBar(S,false)+table(D.head.map((t,i)=>i?{t,n:1}:{t}),trs,{maxh:460,foot:sumFmt(D.total,1)}));
}

/* ---------- ตามแผนก ---------- */
function pgDept(S){
  const cs=S.rangeCases,names=[...new Set([...DEPTS.map(d=>d.name),...cs.map(c=>c.dept)])];
  const rows=names.map(n=>({n,cs:cs.filter(c=>c.dept===n)})).filter(x=>x.cs.length).map(x=>({...x,m:summarize(x.cs,S)})).sort((a,b)=>b.m.done-a.m.done);
  const all=summarize(cs,S);
  let h=card('จำนวนผ่าตัดแต่ละแผนก','ช่วงที่เลือก: '+fmtDate(S.range.from)+' – '+fmtDate(S.range.to),hbars(rows.map(r=>({label:r.n,value:r.m.done,color:deptColor(r.n),text:num(r.m.done)+' ('+num(ratio(r.m.done*100,all.done),1)+'%)'}))));
  const trs=rows.map(r=>({attr:'class="click" data-dept="'+esc(r.n)+'"',cells:['<i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:'+deptColor(r.n)+';margin-right:6px"></i>'+esc(r.n),num(r.m.done),num(r.m.elective),num(r.m.emergency),pct(r.m.cancelled,r.m.cancelled+r.m.elective),num(r.m.avgMin),hrs(r.m.minutes),pct(r.m.icu,r.m.done),pct(r.m.reop,r.m.done),num(ratio(r.m.advCases*1000,r.m.done),1),num(r.m.died)]}));
  h+=card('ตารางตัวชี้วัดแต่ละแผนก','คลิกแถวเพื่อกรองทั้งแดชบอร์ดเฉพาะแผนกนั้น',table([{t:'แผนก'},{t:'สำเร็จ',n:1},{t:'ตามนัด',n:1},{t:'ฉุกเฉิน',n:1},{t:'ยกเลิก %',n:1},{t:'เฉลี่ย (นาที)',n:1},{t:'ชม.รวม',n:1},{t:'ICU %',n:1},{t:'ผ่าตัดซ้ำ %',n:1},{t:'ผลข้างเคียง/1000',n:1},{t:'เสียชีวิต',n:1}],trs,
    {foot:['รวมทุกแผนก',num(all.done),num(all.elective),num(all.emergency),pct(all.cancelled,all.cancelled+all.elective),num(all.avgMin),hrs(all.minutes),pct(all.icu,all.done),pct(all.reop,all.done),num(ratio(all.advCases*1000,all.done),1),num(all.died)]}));
  const g=autoGran(S.range.from,S.range.to)==='day'?'week':autoGran(S.range.from,S.range.to);
  const keys=bucketList(S.range.from,S.range.to,g);
  const top=rows.slice(0,8);
  h+=card('แนวโน้มแต่ละแผนก','แผนกที่มีเคสมากที่สุด 8 อันดับแรก',barChart({labels:keys.map(k=>bucketLabel(k,g)),stacked:true,series:top.map(r=>({name:r.n,color:deptColor(r.n),values:keys.map(k=>r.cs.filter(c=>c.status==='done'&&bucketKey(c.date,g)===k).length)})),title:'แนวโน้มแต่ละแผนก'}));
  h+=exportCard(S,true);
  return h;
}
