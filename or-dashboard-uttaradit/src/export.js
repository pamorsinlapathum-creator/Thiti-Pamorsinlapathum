/* ===== ส่งออก: บันทึกไฟล์, CSV, Excel, Word ===== */
async function saveFile(filename,data,mime){
  try{
    if(typeof window!=='undefined'&&window.claude&&window.claude.use){
      const dl=await window.claude.use('downloads');
      if(dl){await dl.save({filename,data});return true}
    }
  }catch(e){if(e&&e.code==='declined')return false}
  const blob=data instanceof Blob?data:new Blob([data],{type:mime||'application/octet-stream'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.rel='noopener';document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);return true;
}
function casesToCSV(cs){
  const head=CSV_FIELDS.map(f=>f[1]).join(',');
  const rows=cs.map(c=>[c.date,hm(c.start),c.status==='done'?hm(c.end):'',c.room,c.dept,c.proc,c.type==='emergency'?'ฉุกเฉิน':'ตามนัด',c.anes,c.asa||'',c.status==='cancelled'?'ยกเลิก':'ผ่าตัดแล้ว',c.cancel,
    OUTCOMES[c.outcome]||'',c.adverse.map(a=>advName(a.t)).join(';'),c.adverse.length?Math.max(...c.adverse.map(a=>a.sev)):'',c.surgeon,c.anesDoc,c.anesNurse,c.scrub,c.circ,c.hn||'',
    c.timeout==null?'':c.timeout?1:0,c.abx==null?'':c.abx?1:0,c.countOk==null?'':c.countOk?1:0].map(csvEscape).join(','));
  return '﻿'+head+'\n'+rows.join('\n')+'\n';
}

const r2=x=>Math.round(x*100)/100;
function otTitle(S,month){return 'บัญชีสรุปการปฏิบัติงานนอกเวลาราชการ ห้องผ่าตัด ประจำเดือน'+fmtMonth(month,true)}
function rateText(S,g){const st=S.settings;return (st.mode[g]==='case'?'เหมาจ่ายเคสละ ':'ชั่วโมงละ ')+num(st.rate[g])+' บาท'}

/* ---------- Excel ---------- */
function buildXlsx(S,ps,month){
  const X=XLSX,st=S.settings,wb=X.utils.book_new();
  const title=otTitle(S,month);
  // 1) สรุป
  const aoa=[[st.hospital],[st.unit_name],[title],['จัดทำจากข้อมูลห้องผ่าตัด · พิมพ์เมื่อ '+fmtDate(ymd(new Date()))+' · '+(S.sample?'ข้อมูลตัวอย่าง (ยังไม่ใช่ข้อมูลจริง)':'ข้อมูลที่นำเข้า')],[]];
  const head=['ลำดับ','ชื่อ-สกุล','กลุ่ม','บทบาท','จำนวนเคส','วันที่ปฏิบัติ','ชั่วโมงรวม','ชั่วโมงนอกเวลา (จริง)','ชั่วโมงที่นับเบิก','เคสที่มีเวลานอกเวลา','วิธีคิด','อัตรา (บาท)','จำนวนเงิน (บาท)'];
  aoa.push(head);const r0=aoa.length;
  ps.forEach((p,i)=>aoa.push([i+1,p.name,GROUP_LABEL[p.group],p.roleText,p.cases,p.days.size,r2(p.minutes/60),r2(p.otRaw/60),r2(p.otCounted/60),p.otCases,st.mode[p.group]==='case'?'ต่อเคส':'ต่อชั่วโมง',st.rate[p.group],r2(p.amount)]));
  const r1=aoa.length;
  const colSum=(ci,v)=>{const L=X.utils.encode_col(ci);return {t:'n',v:r2(v),f:'SUM('+L+r0+':'+L+r1+')'}};
  aoa.push(['','รวม','','',colSum(4,sum(ps,p=>p.cases)),'',colSum(6,sum(ps,p=>p.minutes/60)),colSum(7,sum(ps,p=>p.otRaw/60)),colSum(8,sum(ps,p=>p.otCounted/60)),colSum(9,sum(ps,p=>p.otCases)),'','',colSum(12,sum(ps,p=>p.amount))]);
  aoa.push([],['ผู้จัดทำ ................................................','','','','หัวหน้าห้องผ่าตัด ................................................','','','','ผู้ตรวจสอบ (การเงิน) ................................................']);
  const ws1=X.utils.aoa_to_sheet(aoa);
  ws1['!cols']=[6,26,9,22,9,11,11,16,14,14,11,11,15].map(w=>({wch:w}));
  ws1['!merges']=[0,1,2,3].map(r=>({s:{r,c:0},e:{r,c:12}}));
  X.utils.book_append_sheet(wb,ws1,'สรุป');
  // 2) รายวัน
  const d=[['ชื่อ-สกุล','กลุ่ม','วันที่','วัน','ประเภทวัน','เวลาเริ่มแรก','เวลาสุดท้าย','จำนวนเคส','ชั่วโมงรวม','ชั่วโมงนอกเวลา (จริง)','ชั่วโมงที่นับเบิก','เคสที่มีเวลานอกเวลา','จำนวนเงิน (บาท)']];
  ps.forEach(p=>p.dayList.forEach(x=>{if(x.otRaw>0)d.push([p.name,GROUP_LABEL[p.group],fmtDate(x.date),TH_DOW_FULL[parseYmd(x.date).getDay()],DAYTYPE_LABEL[x.type],hm(x.first),hm(x.last),x.cases,r2(x.minutes/60),r2(x.otRaw/60),r2(x.otCounted/60),x.otCases,r2(x.amount)])}));
  const ws2=X.utils.aoa_to_sheet(d);ws2['!cols']=[26,9,14,12,18,12,12,10,11,16,14,14,15].map(w=>({wch:w}));ws2['!autofilter']={ref:'A1:M'+d.length};
  X.utils.book_append_sheet(wb,ws2,'รายวัน (เฉพาะวันที่มี OT)');
  // 3) รายเคส
  const c=[['ชื่อ-สกุล','บทบาทในเคส','วันที่','ห้อง','รหัสเคส','แผนก','หัตถการ','ประเภท','เริ่ม','เสร็จ','นาทีนอกเวลา']];
  ps.forEach(p=>p.dayList.forEach(x=>x.caseRows.forEach(r=>{if(r.ot>0)c.push([p.name,ROLE_LABEL[r.role],fmtDate(x.date),r.c.room,r.c.id,r.c.dept,r.c.proc,typeLabel(r.c),hm(r.c.start),hm(r.c.end),r.ot])})));
  const ws3=X.utils.aoa_to_sheet(c);ws3['!cols']=[26,20,14,8,10,24,28,10,8,8,12].map(w=>({wch:w}));ws3['!autofilter']={ref:'A1:K'+c.length};
  X.utils.book_append_sheet(wb,ws3,'รายเคสที่มี OT');
  // 4) เกณฑ์
  const k=[['เกณฑ์ที่ใช้คำนวณ (ค่าสมมติ — ตรวจสอบกับระเบียบก่อนใช้เบิกจริง)'],['เวลาราชการ',st.workStart+' – '+st.workEnd+' วันจันทร์–ศุกร์'],['วันหยุดสุดสัปดาห์และนักขัตฤกษ์','นับเป็นเวลานอกเวลาทั้งวัน'],['การปัดเศษ','ปัดลงทีละ '+st.unit+' นาที ต่อคนต่อวัน'],
    ['แพทย์',rateText(S,'doctor')],['พยาบาล',rateText(S,'nurse')],['เวลาเตรียม/เก็บห้องของพยาบาล',st.padNurse+' นาทีต่อเคส'],['กรณีอยู่หลายห้องซ้อนเวลา','นับช่วงเวลาที่ซ้อนกันเพียงครั้งเดียว'],['รายการวันหยุดที่ใช้',st.holidays.split(/\s+/).filter(Boolean).join(', ')]];
  const ws4=X.utils.aoa_to_sheet(k);ws4['!cols']=[{wch:34},{wch:90}];X.utils.book_append_sheet(wb,ws4,'เกณฑ์ที่ใช้');
  return X.write(wb,{bookType:'xlsx',type:'array'});
}

/* ---------- Word (.docx สร้างเอง) ---------- */
const xe=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function wRun(t,o={}){const sz=o.sz||32;return '<w:r><w:rPr>'+(o.b?'<w:b/><w:bCs/>':'')+'<w:sz w:val="'+sz+'"/><w:szCs w:val="'+sz+'"/></w:rPr><w:t xml:space="preserve">'+xe(t)+'</w:t></w:r>'}
function wP(t,o={}){return '<w:p><w:pPr><w:spacing w:before="'+(o.before||0)+'" w:after="'+(o.after==null?60:o.after)+'"/>'+(o.keep?'<w:keepNext/>':'')+'<w:jc w:val="'+(o.al||'left')+'"/></w:pPr>'+(t===''?'':wRun(t,o))+'</w:p>'}
function wCell(t,w,o={}){return '<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/>'+(o.span?'<w:gridSpan w:val="'+o.span+'"/>':'')+(o.fill?'<w:shd w:val="clear" w:color="auto" w:fill="'+o.fill+'"/>':'')+'<w:vAlign w:val="center"/></w:tcPr>'+wP(t,{sz:o.sz||26,b:o.b,al:o.al||'left',after:0})+'</w:tc>'}
function wTable(widths,head,rows,foot,sz=26){
  const tw=sum(widths);const bd=['top','left','bottom','right','insideH','insideV'].map(s=>'<w:'+s+' w:val="single" w:sz="4" w:space="0" w:color="444444"/>').join('');
  let x='<w:tbl><w:tblPr><w:tblW w:w="'+tw+'" w:type="dxa"/><w:tblBorders>'+bd+'</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="70" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+widths.map(w=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid>';
  x+='<w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>'+head.map((h,i)=>wCell(h,widths[i],{b:1,al:'center',fill:'E3EFEE',sz})).join('')+'</w:tr>';
  rows.forEach(r=>{x+='<w:tr><w:trPr><w:cantSplit/></w:trPr>'+r.map((c,i)=>wCell(c,widths[i],{al:(typeof c==='number'||/^[\d.,\-:–]+$/.test(String(c)))?'right':'left',sz})).join('')+'</w:tr>'});
  if(foot)x+='<w:tr><w:trPr><w:cantSplit/></w:trPr>'+foot.map((c,i)=>wCell(c,widths[i],{b:1,al:i===0?'left':'right',fill:'F2F2F2',sz})).join('')+'</w:tr>';
  return x+'</w:tbl>';
}
function wSign(labels){
  const w=Math.floor(10400/labels.length);
  return '<w:tbl><w:tblPr><w:tblW w:w="10400" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>'+labels.map(()=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>'+
    labels.map(l=>'<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/></w:tcPr>'+wP('',{after:360})+wP('ลงชื่อ ..............................',{al:'center',sz:26,after:0})+wP('( ........................................ )',{al:'center',sz:26,after:0})+wP(l,{al:'center',sz:26,after:0})+wP('วันที่ ........ / ........ / ........',{al:'center',sz:26,after:0})+'</w:tc>').join('')+'</w:tr></w:tbl>';
}
async function buildDocx(S,ps,month){
  const st=S.settings,title=otTitle(S,month),body=[];
  const hdr=()=>{body.push(wP(st.hospital,{b:1,al:'center',sz:36,after:0}),wP(st.unit_name,{al:'center',sz:30,after:0}))};
  hdr();body.push(wP(title,{b:1,al:'center',sz:32,before:120,after:60}));
  if(S.sample)body.push(wP('(เอกสารนี้สร้างจากข้อมูลตัวอย่าง ยังไม่ใช่ข้อมูลจริง)',{al:'center',sz:24,after:60}));
  const widths=[500,2800,2500,800,1000,1300,1500];
  const rows=ps.map((p,i)=>[String(i+1),p.name,p.roleText,num(p.otCases),num(p.otCounted/60,1),st.mode[p.group]==='case'?'ต่อเคส '+num(st.rate[p.group]):'ชม.ละ '+num(st.rate[p.group]),num(p.amount)]);
  body.push(wTable(widths,['ที่','ชื่อ-สกุล','บทบาท','เคส OT','ชม.นับเบิก','อัตรา (บาท)','จำนวนเงิน (บาท)'],rows,['','รวม '+ps.length+' คน','',num(sum(ps,p=>p.otCases)),num(sum(ps,p=>p.otCounted)/60,1),'',num(sum(ps,p=>p.amount))],22));
  body.push(wP('',{after:60}),wP('เกณฑ์: เวลาราชการ '+st.workStart+'–'+st.workEnd+' วันจันทร์–ศุกร์ วันหยุดนับ OT ทั้งวัน ปัดเศษลงทีละ '+st.unit+' นาที · แพทย์ '+rateText(S,'doctor')+' · พยาบาล '+rateText(S,'nurse'),{sz:22,after:120}));
  body.push(wSign(['ผู้จัดทำ','หัวหน้าห้องผ่าตัด','ผู้ตรวจสอบ (การเงิน)']));
  ps.forEach(p=>{
    body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');hdr();
    body.push(wP('รายละเอียดการปฏิบัติงานนอกเวลาราชการ ประจำเดือน'+fmtMonth(month,true),{b:1,al:'center',before:120,after:80}));
    body.push(wP('ชื่อ-สกุล: '+p.name+'    ตำแหน่ง/บทบาท: '+p.roleText,{sz:28,after:80}));
    const dw=[1700,900,1900,1500,700,1000,1000,1100,700];const days=p.dayList.filter(x=>x.otRaw>0);
    body.push(wTable([1500,800,1800,1400,700,1000,1000,1100,1100],['วันที่','วัน','ประเภทวัน','เวลาปฏิบัติ','เคส','OT จริง (ชม.)','นับเบิก (ชม.)','เคสนอกเวลา','บาท'],
      days.map(x=>[fmtDate(x.date),TH_DOW[parseYmd(x.date).getDay()],DAYTYPE_LABEL[x.type],hm(x.first)+'–'+hm(x.last),String(x.cases),num(x.otRaw/60,2),num(x.otCounted/60,1),String(x.otCases),num(x.amount)]),
      ['รวม','','','',num(sum(days,x=>x.cases)),num(p.otRaw/60,2),num(p.otCounted/60,1),num(p.otCases),num(p.amount)],22));
    body.push(wP('',{after:120}),wSign(['ผู้ปฏิบัติงาน','หัวหน้าห้องผ่าตัด','ผู้ตรวจสอบ (การเงิน)']));
  });
  const font='<w:rFonts w:ascii="TH SarabunPSK" w:hAnsi="TH SarabunPSK" w:cs="TH SarabunPSK" w:eastAsia="TH SarabunPSK"/>';
  const ns='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  const doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document '+ns+'><w:body>'+body.join('')+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="750" w:bottom="1000" w:left="750" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>';
  const styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles '+ns+'><w:docDefaults><w:rPrDefault><w:rPr>'+font+'<w:sz w:val="32"/><w:szCs w:val="32"/><w:lang w:val="th-TH" w:eastAsia="th-TH" w:bidi="th-TH"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="60" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>';
  const zip=new JSZip();
  zip.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
  zip.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  zip.file('word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
  zip.file('word/document.xml',doc);zip.file('word/styles.xml',styles);
  return zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}


/* ---------- ส่งออกตารางสรุป (CSV / Excel / PDF) ---------- */
function summaryCSV(D){
  const fix=r=>r.map(csvEscape).join(',');
  return '\ufeff'+fix(D.head)+'\n'+D.rows.map(fix).join('\n')+'\n'+fix(D.total)+'\n';
}
function summaryXlsx(S,D,g){
  const X=XLSX,st=S.settings,wb=X.utils.book_new(),lc=D.lc;
  const aoa=[[st.hospital],[st.unit_name],['สรุปสถิติการผ่าตัด '+sumGLabel(g)+(D.byDept?' แยกตามแผนก':'')],
    ['ช่วงข้อมูล '+fmtDate(S.range.from)+' – '+fmtDate(S.range.to)+' · '+(S.dept==='all'?'ทุกแผนก':S.dept)+(S.sample?' · ข้อมูลตัวอย่าง':'')],[],D.head];
  const h0=aoa.length;
  D.rows.forEach(r=>aoa.push(r.slice()));
  const first=h0+1,last=h0+D.rows.length,tr=aoa.length+1;
  const totalRow=D.total.map((v,i)=>i<lc?v:{f:'SUM('+X.utils.encode_col(i)+first+':'+X.utils.encode_col(i)+last+')'});
  aoa.push(totalRow);
  const ws=X.utils.aoa_to_sheet(aoa);
  // ช่องผลรวมของคอลัมน์ที่เป็นสัดส่วน (เฉลี่ย/วัน) ใช้ค่าที่คำนวณไว้
  const pdIdx=lc+5;ws[X.utils.encode_cell({r:tr-1,c:pdIdx})]={t:'n',v:D.total[pdIdx]};
  D.rows.forEach((r,ri)=>{r.forEach((v,ci)=>{if(ci>=lc&&typeof v==='number'){const a=ws[X.utils.encode_cell({r:h0+ri,c:ci})];if(a)a.z=(ci===lc+4||ci===lc+5)?'0.0':'0'}})});
  ws['!cols']=D.head.map((x,i)=>({wch:i===0?30:i===1&&D.byDept?26:13}));
  ws['!merges']=[0,1,2,3].map(r=>({s:{r,c:0},e:{r,c:Math.max(3,lc+3)}}));
  X.utils.book_append_sheet(wb,ws,'สรุป');
  return X.write(wb,{bookType:'xlsx',type:'array'});
}
async function summaryPdf(S,D,g,wantPages){
  try{await document.fonts.ready}catch(e){}
  const st=S.settings,lc=D.lc,W=1684,H=1191,M=60; // A4 แนวนอน ที่ 2 เท่าของ 842x595 pt
  const FF='"Sarabun","TH Sarabun New","Noto Sans Thai",Tahoma,sans-serif';
  const fs=22,rh=38,thH=56,topH=190,botH=70;
  const perPage=Math.floor((H-topH-botH-thH-rh)/rh);
  const rowsAll=D.rows.map(r=>sumFmt(r,lc));
  const pages=Math.max(1,Math.ceil(rowsAll.length/perPage));
  const colW=D.head.map((_,i)=>i===0?(D.byDept?300:340):(i===1&&D.byDept?260:null));
  const fixed=colW.reduce((a,b)=>a+(b||0),0),nflex=colW.filter(x=>!x).length,fw=(W-2*M-fixed)/nflex;
  const cw=colW.map(x=>x||fw);
  const jpgs=[],urls=[];
  for(let p=0;p<pages;p++){
    const cv=document.createElement('canvas');cv.width=1263;cv.height=893;const c=cv.getContext('2d');c.scale(.75,.75);
    c.fillStyle='#fff';c.fillRect(0,0,W,H);c.fillStyle='#111';c.textBaseline='middle';
    c.font='600 34px '+FF;c.fillText(st.hospital||'',M,M+14);
    c.font='500 26px '+FF;c.fillText((st.unit_name||'')+' · สรุปสถิติการผ่าตัด '+sumGLabel(g)+(D.byDept?' แยกตามแผนก':''),M,M+60);
    c.font='400 22px '+FF;c.fillStyle='#444';
    c.fillText('ช่วงข้อมูล '+fmtDate(S.range.from)+' – '+fmtDate(S.range.to)+' · '+(S.dept==='all'?'ทุกแผนก':S.dept)+(S.sample?' · ข้อมูลตัวอย่าง':''),M,M+102);
    let y=topH;
    const drawRow=(cells,h,bg,bold,color)=>{
      if(bg){c.fillStyle=bg;c.fillRect(M,y,W-2*M,h)}
      c.fillStyle=color||'#111';c.font=(bold?'600 ':'400 ')+fs+'px '+FF;let x=M;
      cells.forEach((t,i)=>{const w=cw[i];if(i<lc){c.textAlign='left';c.fillText(String(t),x+10,y+h/2,w-16)}else{c.textAlign='right';c.fillText(String(t),x+w-10,y+h/2,w-14)}x+=w});
      c.textAlign='left';c.strokeStyle='#ccd';c.lineWidth=1;c.beginPath();c.moveTo(M,y+h);c.lineTo(W-M,y+h);c.stroke();y+=h};
    drawRow(D.head,thH,'#1f3a5f',true,'#fff');
    rowsAll.slice(p*perPage,(p+1)*perPage).forEach((r,i)=>drawRow(r,rh,i%2?'#f3f6fa':null,false));
    if(p===pages-1)drawRow(sumFmt(D.total,lc),rh+4,'#dfe8f3',true);
    c.fillStyle='#666';c.font='400 20px '+FF;c.textAlign='left';
    c.fillText('พิมพ์เมื่อ '+fmtDate(ymd(new Date()))+' · จาก HOSxP XE',M,H-40);
    c.textAlign='right';c.fillText('หน้า '+(p+1)+'/'+pages,W-M,H-40);c.textAlign='left';
    const url=cv.toDataURL('image/jpeg',0.8);urls.push(url);
    jpgs.push(Uint8Array.from(atob(url.split(',')[1]),ch=>ch.charCodeAt(0)));
  }
  if(wantPages)return urls;
  // ประกอบไฟล์ PDF (ภาพ JPEG หน้าละ 1 ภาพ เพื่อให้แสดงภาษาไทยได้ถูกต้องทุกเครื่อง)
  const enc=new TextEncoder(),parts=[],offs=[];let len=0;
  const put=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length};
  put('%PDF-1.4\n');
  const nObj=2+pages*3;
  const obj=(n,fn)=>{offs[n]=len;put(n+' 0 obj\n');fn();put('\nendobj\n')};
  obj(1,()=>put('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2,()=>put('<< /Type /Pages /Kids ['+jpgs.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] /Count '+pages+' >>'));
  jpgs.forEach((j,i)=>{const pn=3+i*3,cn=pn+1,im=pn+2;
    obj(pn,()=>put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+cn+' 0 R >>'));
    const cs='q 842 0 0 595 0 0 cm /Im0 Do Q';
    obj(cn,()=>put('<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream'));
    obj(im,()=>{put('<< /Type /XObject /Subtype /Image /Width 1263 /Height 893 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+j.length+' >>\nstream\n');put(j);put('\nendstream')});
  });
  const xr=len;put('xref\n0 '+(nObj+1)+'\n0000000000 65535 f \n');
  for(let n=1;n<=nObj;n++)put(String(offs[n]).padStart(10,'0')+' 00000 n \n');
  put('trailer\n<< /Size '+(nObj+1)+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
  return new Blob(parts,{type:'application/pdf'});
}

/* ---------- ดูตัวอย่างก่อนพิมพ์ ---------- */
async function openSummaryPreview(S,by){
  const g=sumGran(S),D=summaryData(S,g,by);
  const dlg=document.getElementById('prev');
  dlg.innerHTML='<div class="pv-head"><b>ตัวอย่างก่อนพิมพ์ · สรุปสถิติ '+sumGLabel(g)+(by?' แยกตามแผนก':'')+'</b><span class="pv-act"><button class="btn sm" data-act="prevprint">พิมพ์</button><button class="btn sm" data-act="sumpdf"'+(by?' data-by="1"':'')+'>ดาวน์โหลด PDF</button><button class="btn sm" data-act="sumxlsx"'+(by?' data-by="1"':'')+'>Excel</button><button class="btn sm" data-act="sumcsv"'+(by?' data-by="1"':'')+'>CSV</button><button class="btn ghost sm" data-act="prevclose">ปิด</button></span></div><div class="pv-body" id="pvBody"><p class="note">กำลังสร้างตัวอย่าง…</p></div>';
  try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}
  const urls=await summaryPdf(S,D,g,true);
  S.prevUrls=urls;
  document.getElementById('pvBody').innerHTML=urls.length>60?'<p class="note">ข้อมูลยาว '+urls.length+' หน้า แสดงตัวอย่าง 60 หน้าแรก (พิมพ์หรือดาวน์โหลดจะได้ครบทุกหน้า)</p>'+urls.slice(0,60).map((u,i)=>'<figure><img src="'+u+'" alt="หน้า '+(i+1)+'"><figcaption>หน้า '+(i+1)+' / '+urls.length+'</figcaption></figure>').join(''):urls.map((u,i)=>'<figure><img src="'+u+'" alt="หน้า '+(i+1)+'"><figcaption>หน้า '+(i+1)+' / '+urls.length+'</figcaption></figure>').join('');
}
function printSummaryPreview(S){
  const urls=S.prevUrls||[];if(!urls.length)return false;
  const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
  const d=f.contentDocument;d.open();
  d.write('<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4 landscape;margin:0}html,body{margin:0}img{display:block;width:297mm;height:210mm;page-break-after:always}</style></head><body>'+urls.map(u=>'<img src="'+u+'">').join('')+'</body></html>');d.close();
  const go=()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){}setTimeout(()=>f.remove(),60000)};
  setTimeout(go,400);return true;
}
