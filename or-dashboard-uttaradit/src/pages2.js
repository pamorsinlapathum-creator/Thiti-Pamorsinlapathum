/* ===== หน้าจอ (2): ผลผ่าตัด, ผลข้างเคียง, ศูนย์คุณภาพ, รายการ, รายบุคคล, OT, ตั้งค่า ===== */
function monthSeries(S,cs){const g=autoGran(S.range.from,S.range.to)==='day'?'week':autoGran(S.range.from,S.range.to);return {g,ser:scopeSeries(cs,S.range.from,S.range.to,g)}}
const rate=(a,b)=>b?a*100/b:0;

/* ---------- ผลการผ่าตัด ---------- */
function pgOutcome(S){
  const cs=S.scoped,done=cs.filter(c=>c.status==='done'),sm=summarize(cs,S);
  let h='<div class="grid kpis">'+kpi('กลับหอผู้ป่วย/กลับบ้านตามปกติ',pct(sm.ward+sm.home,sm.done),num(sm.ward+sm.home)+' เคส','good')+kpi('ย้ายเข้า ICU',pct(sm.icu,sm.done),num(sm.icu)+' เคส')+
    kpi('ผ่าตัดซ้ำภายใน 48 ชม.',pct(sm.reop,sm.done,2),num(sm.reop)+' เคส · เป้า ≤ '+S.settings.targets.reop+'%',rate(sm.reop,sm.done)>S.settings.targets.reop?'warn':'good')+
    kpi('เสียชีวิตภายใน 24 ชม.',pct(sm.died,sm.done,2),num(sm.died)+' เคส',sm.died?'bad':'good')+'</div>';
  h+='<div class="grid g2">'+card('การกระจายผลการผ่าตัด','เฉพาะเคสที่ผ่าตัดสำเร็จ',donut(Object.keys(OUTCOMES).map(k=>({label:OUTCOMES[k],value:done.filter(c=>c.outcome===k).length,color:OUT_COLOR[k]})),{title:'ผลการผ่าตัด'}));
  const {g,ser}=monthSeries(S,done);
  h+=card('แนวโน้มผลที่ต้องติดตาม (%)','ย้าย ICU, ผ่าตัดซ้ำ, เสียชีวิต แยกตามช่วงเวลา',lineChart({labels:ser.map(s=>s.label),series:[{name:'ย้าย ICU',color:'var(--c3)',values:ser.map(s=>rate(s.cs.filter(c=>c.outcome==='icu').length,s.cs.length))},{name:'ผ่าตัดซ้ำ',color:'var(--c5)',values:ser.map(s=>rate(s.cs.filter(c=>c.outcome==='reop').length,s.cs.length))},{name:'เสียชีวิต',color:'var(--bad)',values:ser.map(s=>rate(s.cs.filter(c=>c.outcome==='died').length,s.cs.length))}],fmt:v=>num(v,1)+'%',area:false,half:true,title:'แนวโน้มผล'}))+'</div>';
  const known=[...new Set(done.map(c=>c.dept))];
  const rows=known.map(n=>{const a=done.filter(c=>c.dept===n);return {cells:[esc(n),num(a.length),...Object.keys(OUTCOMES).map(k=>num(a.filter(c=>c.outcome===k).length))]}}).sort((a,b)=>+b.cells[1].replace(/,/g,'')-+a.cells[1].replace(/,/g,''));
  h+=card('ผลการผ่าตัดแยกแผนก','จำนวนเคส',table([{t:'แผนก'},{t:'รวม',n:1},...Object.keys(OUTCOMES).map(k=>({t:OUTCOMES[k],n:1}))],rows));
  const bad=done.filter(c=>c.outcome==='died'||c.outcome==='reop').sort((a,b)=>a.date<b.date?1:-1).slice(0,15);
  h+=card('เคสที่ต้องทบทวน (ผ่าตัดซ้ำ/เสียชีวิต) 15 รายการล่าสุด','คลิกเพื่อดูรายละเอียด',table([{t:'วันที่'},{t:'แผนก'},{t:'หัตถการ'},{t:'ประเภท'},{t:'ASA',n:1},{t:'ผล'}],bad.map(c=>({attr:'class="click" data-case="'+esc(c.id)+'"',cells:[fmtDate(c.date),esc(c.dept),esc(c.proc),typeLabel(c),c.asa||'-','<span class="pill '+(c.outcome==='died'?'bad':'warn')+'">'+esc(OUTCOMES[c.outcome])+'</span>']}))));
  return h;
}

/* ---------- ผลข้างเคียง ---------- */
function advName(t){return ADV_NAME[t]||(t.startsWith('other:')?t.slice(6):t)}
function pgAdverse(S){
  const done=S.scoped.filter(c=>c.status==='done'),withAdv=done.filter(c=>c.adverse.length);
  const ev=withAdv.flatMap(c=>c.adverse.map(a=>({c,...a})));
  const sm=summarize(S.scoped,S);const sevN=k=>ev.filter(e=>e.sev===k).length,never=ev.filter(e=>e.t==='wrong').length;
  let h='<div class="grid kpis">'+kpi('จำนวนเหตุการณ์',num(ev.length),'ใน '+num(withAdv.length)+' เคส',ev.length?'warn':'good')+kpi('อัตราเคสที่มีผลข้างเคียง',num(ratio(withAdv.length*1000,done.length),1),'ต่อ 1,000 เคส')+
    kpi('ระดับสูง',num(sevN(3)),'ต้องทบทวนเชิงลึก',sevN(3)?'bad':'good')+kpi('Never event',num(never),'ผ่าตัดผิดข้าง/ตำแหน่ง/คน',never?'bad':'good')+'</div>';
  const byT=Object.entries(ev.reduce((m,e)=>{m[e.t]=(m[e.t]||0)+1;return m},{})).sort((a,b)=>b[1]-a[1]);
  h+='<div class="grid g2">'+card('ผลข้างเคียงแยกชนิด','จำนวนเหตุการณ์ในช่วงที่เลือก',hbars(byT.map(([t,n],i)=>({label:advName(t),value:n,color:CC(i)}))));
  h+=card('ระดับความรุนแรง','',donut([1,2,3].map(k=>({label:SEV[k],value:sevN(k),color:['var(--good)','var(--warn)','var(--bad)'][k-1]})),{center:'เหตุการณ์',title:'ความรุนแรง'}))+'</div>';
  const {ser}=monthSeries(S,done);
  h+=card('แนวโน้มอัตราเคสที่มีผลข้างเคียง','ต่อ 1,000 เคส',lineChart({labels:ser.map(s=>s.label),series:[{name:'ต่อ 1,000 เคส',values:ser.map(s=>s.cs.length?s.cs.filter(c=>c.adverse.length).length*1000/s.cs.length:0),color:'var(--warn)'}],fmt:v=>num(v,0),title:'แนวโน้มผลข้างเคียง'}));
  const dn=[...new Set(done.map(c=>c.dept))].map(n=>{const a=done.filter(c=>c.dept===n),b=a.filter(c=>c.adverse.length);return {n,a:a.length,b:b.length}}).filter(x=>x.a).sort((x,y)=>ratio(y.b,y.a)-ratio(x.b,x.a));
  h+=card('อัตราตามแผนก','ต่อ 1,000 เคส (เรียงมากไปน้อย)',hbars(dn.map(x=>({label:x.n,value:ratio(x.b*1000,x.a),text:num(ratio(x.b*1000,x.a),0)+' ('+x.b+'/'+x.a+')',color:deptColor(x.n)}))));
  const recent=ev.slice().sort((a,b)=>a.c.date<b.c.date?1:-1).slice(0,30);
  h+=card('รายการล่าสุด 30 เหตุการณ์','คลิกเพื่อดูรายละเอียดเคส',table([{t:'วันที่'},{t:'แผนก'},{t:'หัตถการ'},{t:'ผลข้างเคียง'},{t:'ความรุนแรง'},{t:'ศัลยแพทย์'}],recent.map(e=>({attr:'class="click" data-case="'+esc(e.c.id)+'"',cells:[fmtDate(e.c.date),esc(e.c.dept),esc(e.c.proc),esc(advName(e.t)),'<span class="pill '+(['','good','warn','bad'][e.sev])+'">'+SEV[e.sev]+'</span>',esc(e.c.surgeon)]})),{maxh:420}));
  return h;
}

/* ---------- ศูนย์คุณภาพ ---------- */
function qualityIndicators(q,S){
  const t=S.settings.targets,never=S.scoped.filter(c=>c.adverse.some(a=>a.t==='wrong')).length;
  return [
    {n:'เคสแรกของห้องเริ่มตรงเวลา (≤ '+S.settings.firstCaseBy+')',v:q.firstCase.rate,u:'%',t:t.firstCase,hi:true,d:q.firstCase.ok+'/'+q.firstCase.n+' ห้อง-วัน'},
    {n:'การใช้ห้องผ่าตัดในเวลาราชการ',v:q.util.rate,u:'%',t:t.util,hi:true,d:'เวลาใช้ '+hrs(q.util.used)+' จาก '+hrs(q.util.cap)+' ชม.'},
    {n:'ยกเลิกผ่าตัดตามนัด',v:q.cancel.rate,u:'%',t:t.cancel,hi:false,d:q.cancel.n+'/'+q.cancel.of+' เคส'},
    {n:'Time out ครบ (Surgical Safety 9-6-6)',v:q.timeout.rate,u:'%',t:t.timeout,hi:true,d:q.timeout.ok+'/'+q.timeout.n+' เคส'},
    {n:'ให้ยาปฏิชีวนะก่อนผ่าตัดทันเวลา',v:q.abx.rate,u:'%',t:t.abx,hi:true,d:q.abx.ok+'/'+q.abx.n+' เคสที่เข้าข่าย'},
    {n:'ผ่าตัดซ้ำภายใน 48 ชม.',v:q.rates.reop,u:'%',t:t.reop,hi:false,d:q.reop+'/'+q.done+' เคส',dec:2},
    {n:'ติดเชื้อแผลผ่าตัด (SSI)',v:q.rates.ssi,u:'%',t:t.ssi,hi:false,d:q.ssi+'/'+q.done+' เคส',dec:2},
    {n:'นับเครื่องมือ/ผ้าซับไม่ตรง',v:q.rates.count,u:'%',t:t.count,hi:false,d:q.countBad+'/'+q.done+' เคส',dec:2},
    {n:'เสียชีวิตภายใน 24 ชม.',v:q.rates.died,u:'%',t:t.died,hi:false,d:q.died+'/'+q.done+' เคส',dec:2},
    {n:'เวลาเปลี่ยนเคสเฉลี่ย (นาที)',v:q.turnover.avg,u:' นาที',t:S.settings.turnoverMax,hi:false,d:'เกิน '+S.settings.turnoverMax+' นาที: '+q.turnover.over+'/'+q.turnover.n+' ครั้ง',dec:0},
    {n:'Never event (ผ่าตัดผิดข้าง/ตำแหน่ง/คน)',v:never,u:' เหตุการณ์',t:0,hi:false,d:'เป้าหมายคือ 0',dec:0,zero:true},
  ];
}
function pgQuality(S){
  const q=qualityStats(S.scoped,S),ind=qualityIndicators(q,S);
  const rows=ind.map(i=>({cells:[esc(i.n),'<b>'+num(i.v,i.dec==null?1:i.dec)+i.u+'</b>',(i.hi?'≥ ':'≤ ')+num(i.t,i.dec==null?0:i.dec)+(i.u==='%'?'%':''),statusPill(i.v,i.t,i.hi,i.zero?0:.1),'<span class="note">'+esc(i.d)+'</span>']}));
  let h='<div class="banner">เป้าหมายในตารางเป็นค่าตัวอย่าง ปรับให้ตรงกับเกณฑ์ของโรงพยาบาลได้ที่เมนู ตั้งค่า</div>';
  h+=card('ตัวชี้วัดคุณภาพห้องผ่าตัด',fmtDate(S.range.from)+' – '+fmtDate(S.range.to)+(S.dept!=='all'?' · แผนก'+esc(S.dept):''),table([{t:'ตัวชี้วัด'},{t:'ผลลัพธ์',n:1},{t:'เป้าหมาย',n:1},{t:'สถานะ'},{t:'รายละเอียด'}],rows));
  const g=autoGran(S.range.from,S.range.to)==='day'?'week':autoGran(S.range.from,S.range.to);
  const ser=scopeSeries(S.scoped,S.range.from,S.range.to,g),qs=ser.map(s=>qualityStats(s.cs,S));
  h+='<div class="grid g2">'+card('เคสแรกเริ่มตรงเวลา (%)','เส้นประคือเป้าหมาย',lineChart({labels:ser.map(s=>s.label),series:[{name:'เริ่มตรงเวลา',values:qs.map(x=>x.firstCase.rate),color:'var(--c1)'}],target:S.settings.targets.firstCase,max:100,fmt:v=>num(v,0)+'%',title:'เคสแรกตรงเวลา',half:true}))+
    card('ยกเลิกผ่าตัดตามนัด (%)','เส้นประคือเป้าหมายสูงสุด',lineChart({labels:ser.map(s=>s.label),series:[{name:'ยกเลิก',values:qs.map(x=>x.cancel.rate),color:'var(--c3)'}],target:S.settings.targets.cancel,fmt:v=>num(v,1)+'%',title:'ยกเลิกผ่าตัด',half:true}))+
    card('Time out ครบ (%)','Surgical Safety Checklist 9-6-6',lineChart({labels:ser.map(s=>s.label),series:[{name:'Time out',values:qs.map(x=>x.timeout.rate),color:'var(--c4)'}],target:S.settings.targets.timeout,max:100,fmt:v=>num(v,0)+'%',title:'Time out',half:true}))+
    card('การใช้ห้องในเวลาราชการ (%)','เฉพาะวันทำการ ห้อง OR1–OR7',lineChart({labels:ser.map(s=>s.label),series:[{name:'ใช้ห้อง',values:qs.map(x=>x.util.rate),color:'var(--c2)'}],target:S.settings.targets.util,max:100,fmt:v=>num(v,0)+'%',title:'การใช้ห้อง',half:true}))+'</div>';
  const cr={};S.scoped.filter(c=>c.status==='cancelled').forEach(c=>{cr[c.cancel||'ไม่ระบุ']=(cr[c.cancel||'ไม่ระบุ']||0)+1});
  h+=card('สาเหตุการยกเลิกผ่าตัด','จำนวนเคสในช่วงที่เลือก',hbars(Object.entries(cr).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({label:k,value:v,color:'var(--c3)'}))));
  return h;
}

/* ---------- รายการเคส ---------- */
function listFilter(S){
  const L=S.list,q=L.q.trim().toLowerCase();
  return S.scoped.filter(c=>{
    if(L.room&&c.room!==L.room)return false;
    if(L.type&&c.type!==L.type)return false;
    if(L.status==='cancelled'&&c.status!=='cancelled')return false;
    if(L.status==='adverse'&&!c.adverse.length)return false;
    if(L.status&&L.status!=='cancelled'&&L.status!=='adverse'&&c.outcome!==L.status)return false;
    if(q&&!(c.hn+' '+c.proc+' '+c.surgeon+' '+c.dept+' '+c.id).toLowerCase().includes(q))return false;
    return true}).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:b.start-a.start);
}
function pgList(S){
  const L=S.list,rows=listFilter(S),per=40,pages=Math.max(1,Math.ceil(rows.length/per));L.page=Math.min(L.page,pages-1);
  const rooms=[...new Set(S.scoped.map(c=>c.room))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
  const sel=(id,label,opts,val)=>'<label class="ctl"><span class="note">'+label+'</span><select id="'+id+'">'+opts.map(([v,t])=>'<option value="'+esc(v)+'"'+(v===val?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';
  let h='<div class="card row">'+'<label class="ctl"><span class="note">ค้นหา</span><input type="search" id="listQ" placeholder="HN, หัตถการ, แพทย์" value="'+esc(L.q)+'"></label>'+
    sel('listRoom','ห้อง',[['','ทุกห้อง'],...rooms.map(r=>[r,r])],L.room)+sel('listType','ประเภท',[['','ทุกประเภท'],['elective','ตามนัด'],['emergency','ฉุกเฉิน']],L.type)+
    sel('listStatus','ผล',[['','ทั้งหมด'],['cancelled','ยกเลิก'],['adverse','มีผลข้างเคียง'],...Object.keys(OUTCOMES).map(k=>[k,OUTCOMES[k]])],L.status)+
    '<span class="note">พบ '+num(rows.length)+' เคส</span><button class="btn ghost sm" data-act="exportlist">ส่งออก CSV</button></div>';
  const pg=rows.slice(L.page*per,(L.page+1)*per);
  h+=card('รายการผ่าตัด',fmtDate(S.range.from)+' – '+fmtDate(S.range.to),table([{t:'วันที่'},{t:'เวลา'},{t:'ห้อง'},{t:'แผนก'},{t:'หัตถการ'},{t:'ประเภท'},{t:'ศัลยแพทย์'},{t:'ผล'},{t:'ผลข้างเคียง'}],
    pg.map(c=>({attr:'class="click" data-case="'+esc(c.id)+'"',cells:[fmtDate(c.date),hm(c.start)+(c.status==='done'?'–'+hm(c.end):''),esc(c.room),esc(c.dept),esc(c.proc),typeLabel(c),esc(c.surgeon),c.status==='cancelled'?'<span class="pill mute">ยกเลิก</span>':esc(OUTCOMES[c.outcome]||c.outcome),c.adverse.length?esc(c.adverse.map(a=>advName(a.t)).join(', ')):'']}))
  )+'<div class="pager"><button class="btn ghost sm" data-act="pgprev"'+(L.page<=0?' disabled':'')+'>ก่อนหน้า</button><span>หน้า '+(L.page+1)+' / '+pages+'</span><button class="btn ghost sm" data-act="pgnext"'+(L.page>=pages-1?' disabled':'')+'>ถัดไป</button></div>');
  return h;
}
function caseDialog(S,id){
  const c=S.all.find(x=>x.id===id);if(!c)return '';
  const row=(k,v)=>'<tr><td class="note">'+k+'</td><td>'+v+'</td></tr>';
  const yn=v=>v==null?'-':v?'<span class="pill good">ครบ</span>':'<span class="pill bad">ไม่ครบ</span>';
  return '<h2>'+esc(c.proc||'ผ่าตัด')+'</h2><div class="note">'+fmtDate(c.date,true)+' · '+esc(c.room)+' · '+esc(c.dept)+'</div><table style="margin-top:8px"><tbody>'+
    row('เวลา',hm(c.start)+(c.status==='done'?' – '+hm(c.end)+' ('+(c.end-c.start)+' นาที)':' (ยกเลิก: '+esc(c.cancel)+')'))+row('ประเภท / ASA',typeLabel(c)+' · ASA '+(c.asa||'-'))+row('การระงับความรู้สึก',esc(c.anes||'-'))+
    row('ผล',esc(OUTCOMES[c.outcome]||'-'))+row('ผลข้างเคียง',c.adverse.length?c.adverse.map(a=>esc(advName(a.t))+' ('+SEV[a.sev]+')').join('<br>'):'ไม่มี')+
    ROLE_KEYS.map(r=>row(ROLE_LABEL[r],esc(c[r]||'-'))).join('')+row('Time out',yn(c.timeout))+row('ยาปฏิชีวนะ',yn(c.abx))+row('นับเครื่องมือตรง',yn(c.countOk))+row('HN',esc(c.hn||'-'))+
    '</tbody></table><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-act="closedlg">ปิด</button></div>';
}

/* ---------- สถิติรายบุคคล ---------- */
function pgPeople(S){
  const P=S.people;const ps=personStats(S.rangeCases,S).filter(p=>p.group===P.group&&(!P.q||p.name.includes(P.q))).sort((a,b)=>b.cases-a.cases);
  let h='<div class="card row sp"><div class="row"><div class="seg" role="group" aria-label="กลุ่มบุคลากร"><button data-pgrp="doctor" aria-pressed="'+(P.group==='doctor')+'">แพทย์</button><button data-pgrp="nurse" aria-pressed="'+(P.group==='nurse')+'">พยาบาล</button></div>'+
    '<label class="ctl"><span class="note">ค้นชื่อ</span><input type="search" id="peopleQ" value="'+esc(P.q)+'" placeholder="พิมพ์ชื่อ"></label></div><span class="note">ช่วง '+fmtDate(S.range.from)+' – '+fmtDate(S.range.to)+' · ตัวเลข OT ใช้ค่าสมมติที่ตั้งค่าไว้</span></div>';
  const tot={c:sum(ps,p=>p.cases),m:sum(ps,p=>p.minutes),o:sum(ps,p=>p.otCounted),a:sum(ps,p=>p.amount)};
  h+=card('บุคลากรที่เข้าห้องผ่าตัด','คลิกชื่อเพื่อดูรายวัน/สัปดาห์/เดือน',table([{t:'ชื่อ'},{t:'บทบาท'},{t:'เคส',n:1},{t:'วันที่ปฏิบัติ',n:1},{t:'ชม.รวม',n:1},{t:'ชม. OT (นับเบิก)',n:1},{t:'ประมาณการ (บาท)',n:1}],
    ps.map(p=>({attr:'class="click" data-person="'+esc(p.key)+'"',cells:[esc(p.name),esc(p.roleText),num(p.cases),num(p.days.size),hrs(p.minutes),num(p.otCounted/60,1),num(p.amount)]})),
    {maxh:420,foot:['รวม '+ps.length+' คน','',num(tot.c),'',hrs(tot.m),num(tot.o/60,1),num(tot.a)]}));
  const sel=P.sel&&ps.find(p=>p.key===P.sel);
  if(sel){
    const g=P.gran,m=new Map();
    sel.dayList.forEach(d=>{const k=bucketKey(d.date,g);const o=m.get(k)||{k,cases:0,min:0,ot:0,days:0,amount:0};o.cases+=d.cases;o.min+=d.minutes;o.ot+=d.otCounted;o.days++;o.amount+=d.amount;m.set(k,o)});
    const b=[...m.values()].sort((x,y)=>x.k<y.k?-1:1),lim=g==='day'?40:g==='week'?26:24,view=b.slice(-lim);
    h+=card(esc(sel.name)+' · '+esc(sel.roleText),'<div class="seg" role="group" aria-label="ระดับ">'+[['day','รายวัน'],['week','รายสัปดาห์'],['month','รายเดือน']].map(([k,t])=>'<button data-pgran="'+k+'" aria-pressed="'+(g===k)+'">'+t+'</button>').join('')+'</div>',
      barChart({labels:view.map(x=>bucketLabel(x.k,g)),series:[{name:'จำนวนเคส',values:view.map(x=>x.cases),color:'var(--c1)'},{name:'ชั่วโมง OT',values:view.map(x=>x.ot/60),color:'var(--c3)'}],title:'สถิติรายบุคคล'})+
      table([{t:({day:'วัน',week:'สัปดาห์',month:'เดือน'})[g]},{t:'เคส',n:1},{t:'วันที่ปฏิบัติ',n:1},{t:'ชม.รวม',n:1},{t:'ชม. OT',n:1},{t:'บาท',n:1}],b.slice().reverse().map(x=>({cells:[bucketLabel(x.k,g),num(x.cases),num(x.days),hrs(x.min),num(x.ot/60,1),num(x.amount)]})),{maxh:320}));
  }
  return h;
}

/* ---------- OT / ส่งออกเอกสาร ---------- */
function otMonths(S){const set=[...new Set(S.all.map(c=>c.date.slice(0,7)))].sort().reverse();return set}
function otData(S){
  const O=S.ot,from=O.month+'-01',to=O.month+'-31';
  const cs=S.all.filter(c=>c.date.slice(0,7)===O.month);
  const ps=personStats(cs,S).filter(p=>(O.group==='all'||p.group===O.group)&&(!O.onlyOT||p.otCounted>0)).sort((a,b)=>a.group===b.group?b.otCounted-a.otCounted:a.group<b.group?-1:1);
  return {ps,cs,month:O.month};
}
function pgOT(S){
  const O=S.ot;if(!O.month||!otMonths(S).includes(O.month)){const ms=otMonths(S),last=S.maxDate;const full=parseYmd(addDays(last,1)).getDate()===1;O.month=(!full&&ms[1])?ms[1]:ms[0]}
  const {ps}=otData(S);const sel=ps.filter(p=>!O.off.has(p.key));
  const st=S.settings;
  let h='<div class="card"><div class="row"><label class="ctl"><span class="note">เดือน</span><select id="otMonth">'+otMonths(S).map(m=>'<option value="'+m+'"'+(m===O.month?' selected':'')+'>'+fmtMonth(m,true)+'</option>').join('')+'</select></label>'+
    '<div class="seg" role="group" aria-label="กลุ่ม">'+[['all','ทั้งหมด'],['doctor','แพทย์'],['nurse','พยาบาล']].map(([k,t])=>'<button data-otg="'+k+'" aria-pressed="'+(O.group===k)+'">'+t+'</button>').join('')+'</div>'+
    '<label class="ctl"><input type="checkbox" id="otOnly"'+(O.onlyOT?' checked':'')+'> <span>แสดงเฉพาะผู้ที่มีเวลานอกเวลา</span></label></div>'+
    '<p class="note" style="margin:8px 0 0">เกณฑ์ที่ใช้ (ค่าสมมติ ปรับที่ตั้งค่า): เวลาราชการ '+st.workStart+'–'+st.workEnd+' วันจันทร์–ศุกร์ · วันหยุดสุดสัปดาห์และนักขัตฤกษ์นับ OT ทั้งวัน · ปัดเศษลงทีละ '+st.unit+' นาที · แพทย์ '+(st.mode.doctor==='case'?'เหมาจ่ายเคสละ ':'ชั่วโมงละ ')+num(st.rate.doctor)+' บาท · พยาบาล '+(st.mode.nurse==='case'?'เหมาจ่ายเคสละ ':'ชั่วโมงละ ')+num(st.rate.nurse)+' บาท · ช่วงเวลาที่คนเดียวอยู่หลายห้องนับครั้งเดียว</p></div>';
  const rows=ps.map((p,i)=>({cells:['<input type="checkbox" data-otsel="'+esc(p.key)+'" aria-label="เลือก '+esc(p.name)+'"'+(O.off.has(p.key)?'':' checked')+'>',i+1,esc(p.name),GROUP_LABEL[p.group]+' · '+esc(p.roleText),num(p.cases),num(p.days.size),hrs(p.minutes),num(p.otRaw/60,2),num(p.otCounted/60,1),num(p.otCases),num(p.amount)]}));
  h+=card('สรุปรายบุคคลประจำ'+fmtMonth(O.month,true),'ติ๊กเลือกผู้ที่จะอยู่ในเอกสาร ('+sel.length+' จาก '+ps.length+' คน)',table([{t:'<input type="checkbox" id="otAll" aria-label="เลือกทั้งหมด"'+(sel.length===ps.length?' checked':'')+'>'},{t:'ลำดับ',n:1},{t:'ชื่อ-สกุล'},{t:'กลุ่ม/บทบาท'},{t:'เคส',n:1},{t:'วันที่ปฏิบัติ',n:1},{t:'ชม.รวม',n:1},{t:'ชม.นอกเวลา (จริง)',n:1},{t:'ชม. ที่นับเบิก',n:1},{t:'เคสนอกเวลา',n:1},{t:'จำนวนเงิน (บาท)',n:1}],rows,
    {maxh:460,foot:['','','รวม','',num(sum(sel,p=>p.cases)),'',hrs(sum(sel,p=>p.minutes)),num(sum(sel,p=>p.otRaw)/60,2),num(sum(sel,p=>p.otCounted)/60,1),num(sum(sel,p=>p.otCases)),num(sum(sel,p=>p.amount))]}));
  h+='<div class="card row"><button class="btn" data-act="xlsx"'+(sel.length?'':' disabled')+'>ส่งออก Excel (.xlsx)</button><button class="btn" data-act="docx"'+(sel.length?'':' disabled')+'>ส่งออก Word (.docx)</button><span class="note">Excel: สรุป + รายวัน + รายเคสของทุกคน · Word: แบบฟอร์มสรุปและใบรายตัว มีช่องลงชื่อผู้ตรวจสอบและการเงิน</span></div>';
  return h;
}

/* ---------- ตั้งค่า / ข้อมูล ---------- */
function pgSettings(S){
  const st=S.settings,f=(id,l,v,t='text',extra='')=>'<label>'+l+'<input id="'+id+'" type="'+t+'" value="'+esc(v)+'" '+extra+'></label>';
  const opt=(vals,cur)=>vals.map(([v,t])=>'<option value="'+v+'"'+(String(cur)===String(v)?' selected':'')+'>'+t+'</option>').join('');
  let h='<div class="banner">ค่าที่ตั้งไว้เป็นค่าสมมติสำหรับทดลองใช้ ตรวจสอบกับระเบียบของโรงพยาบาลก่อนนำไปเบิกจริง</div>';
  h+=card('เกณฑ์เวลาและตัวชี้วัด','',
    '<div class="form">'+f('s_workStart','เริ่มเวลาราชการ',st.workStart,'time')+f('s_workEnd','สิ้นสุดเวลาราชการ',st.workEnd,'time')+f('s_rooms','จำนวนห้องผ่าตัด',st.rooms,'number','min="1" max="20"')+f('s_firstCaseBy','เคสแรกเริ่มไม่เกิน',st.firstCaseBy,'time')+f('s_turnoverMax','เวลาเปลี่ยนเคสไม่เกิน (นาที)',st.turnoverMax,'number','min="10"')+
    f('s_hospital','ชื่อโรงพยาบาล (หัวเอกสาร)',st.hospital)+f('s_unitName','ชื่อหน่วยงาน (หัวเอกสาร)',st.unit_name)+'</div>');
  h+=card('ค่าตอบแทนนอกเวลา (OT)','',
    '<div class="form"><label>ปัดเศษเวลาลงเป็นช่วงละ<select id="s_unit">'+opt([[1,'1 นาที (ไม่ปัด)'],[15,'15 นาที'],[30,'30 นาที'],[60,'1 ชั่วโมง']],st.unit)+'</select></label>'+
    '<label>แพทย์ — วิธีคิด<select id="s_modeDoctor">'+opt([['case','เหมาจ่ายต่อเคสที่มีเวลานอกเวลา'],['hour','ต่อชั่วโมงนอกเวลา']],st.mode.doctor)+'</select></label>'+f('s_rateDoctor','แพทย์ — อัตรา (บาท)',st.rate.doctor,'number','min="0"')+
    '<label>พยาบาล — วิธีคิด<select id="s_modeNurse">'+opt([['hour','ต่อชั่วโมงนอกเวลา'],['case','เหมาจ่ายต่อเคสที่มีเวลานอกเวลา']],st.mode.nurse)+'</select></label>'+f('s_rateNurse','พยาบาล — อัตรา (บาท)',st.rate.nurse,'number','min="0"')+
    f('s_padNurse','พยาบาล: เวลาเตรียม/เก็บห้องต่อเคส (นาที)',st.padNurse,'number','min="0" max="120"')+'</div>');
  const tg=st.targets;
  h+=card('เป้าหมายตัวชี้วัดคุณภาพ','ค่า % ยกเว้นระบุ',
    '<div class="form">'+[['firstCase','เคสแรกตรงเวลา ≥'],['util','ใช้ห้องในเวลาราชการ ≥'],['cancel','ยกเลิกผ่าตัด ≤'],['timeout','Time out ครบ ≥'],['abx','ยาปฏิชีวนะทันเวลา ≥'],['reop','ผ่าตัดซ้ำ ≤'],['ssi','SSI ≤'],['count','นับเครื่องมือไม่ตรง ≤'],['died','เสียชีวิต 24 ชม. ≤']].map(([k,l])=>f('t_'+k,l,tg[k],'number','step="0.1" min="0"')).join('')+'</div>');
  h+=card('วันหยุดนักขัตฤกษ์','หนึ่งวันต่อบรรทัด รูปแบบ ค.ศ. ปี-เดือน-วัน (เช่น 2026-12-10) ตรวจกับปฏิทินราชการ',
    '<textarea id="s_holidays" rows="8" aria-label="วันหยุด">'+esc(st.holidays)+'</textarea>');
  h+='<div class="row"><button class="btn" data-act="savesettings">บันทึกการตั้งค่า</button><button class="btn ghost" data-act="resetsettings">คืนค่าเริ่มต้น</button></div>';
  h+=card('ข้อมูล','ขณะนี้ใช้: <b>'+(S.sample?'ข้อมูลตัวอย่างสมมติ':'ข้อมูลที่นำเข้า')+'</b> · '+num(S.all.length)+' รายการ ('+fmtDate(S.minDate)+' – '+fmtDate(S.maxDate)+')',
    '<div class="row"><label class="btn ghost" style="cursor:pointer">นำเข้าไฟล์ CSV<input id="csvFile" type="file" accept=".csv,text/csv" hidden></label><button class="btn ghost" data-act="tpl">ดาวน์โหลดแม่แบบ CSV</button><button class="btn ghost" data-act="exportall">ส่งออกข้อมูลปัจจุบัน (CSV)</button><button class="btn ghost" data-act="usesample">กลับไปใช้ข้อมูลตัวอย่าง</button></div>'+
    '<p class="note">แม่แบบมีหัวคอลัมน์ภาษาไทยหนึ่งแถวต่อหนึ่งเคส ดึงจากโมดูลผ่าตัดของ HOSxP XE (รายการผ่าตัด, ทีมผ่าตัด, เวลาเริ่ม-เสร็จ, ผลและเหตุการณ์ไม่พึงประสงค์) แล้วบันทึกเป็น CSV นำเข้าได้เลย ปีในไฟล์เป็น พ.ศ. หรือ ค.ศ. ก็ได้ ข้อมูลนำเข้าประมวลผลในเครื่องนี้เท่านั้น ไม่ถูกส่งไปที่อื่น</p>'+
    '<pre>'+esc(CSV_FIELDS.map(f=>f[1]).join(' | '))+'</pre>');
  return h;
}
