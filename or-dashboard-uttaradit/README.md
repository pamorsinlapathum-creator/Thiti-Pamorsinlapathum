# OR Dashboard โรงพยาบาลอุตรดิตถ์

แดชบอร์ดห้องผ่าตัด (HTML ไฟล์เดียว) แสดงสถิติผ่าตัดรายวัน/สัปดาห์/เดือน/ไตรมาส/ปีงบประมาณ/ปี
คุณภาพและผลข้างเคียง สถิติรายบุคคล และส่งออก OT เป็น Word/Excel รวมทั้งส่งออกตารางสรุปเป็น PDF/Excel/CSV

> ตอนนี้ใช้ **ข้อมูลตัวอย่างสมมติ** ไม่มีข้อมูลผู้ป่วยหรือบุคลากรจริง

## โครงสร้าง
- `src/` ซอร์สโค้ด (data, core, charts, pages, export, main, style.css, body.html)
- `build.js` รวมซอร์สเป็นไฟล์เดียว (`npm install && npm run build`)
- `public/` ไฟล์พร้อมใช้งาน (`index.html` ทำงานแบบออฟไลน์ได้) ใช้เป็น output ของ Cloudflare Pages

## Deploy ขึ้น Cloudflare Pages (ได้ที่อยู่ลงท้าย .pages.dev)
1. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git → เลือก repo นี้
2. Build command: เว้นว่าง · Build output directory: `public`
3. Save and Deploy → ได้ `https://<ชื่อโปรเจกต์>.pages.dev`

## ก่อนใส่ข้อมูลจริง
อย่าเปิดสาธารณะ ให้ล็อกการเข้าถึงด้วย Cloudflare Access (Zero Trust) ก่อน และอย่าเปิดฐานข้อมูล HOSxP ออกอินเทอร์เน็ตโดยตรง
