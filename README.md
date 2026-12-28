# Syndustry AISA Online Pre-Exam V3.1 — Graphic Integration

29 December 2026 | Candidate for staging; not deployed.

## V3.1 changes
- V3.0 is the master; membership.js and style.css are byte-identical.
- Three home template lines in app.js integrate team B artwork and chapter layout. All exam and membership handlers remain V3.0.
- exam-graphic.css activates only for authenticated exam selection, exam and result DOM views; login, registration, portal and admin retain V3.0.
- Supabase RPC is the only question source. Never upload questions.json or PRIVATE BACKEND to the website.
- Graphic assets must be uploaded alongside index.html. No SQL changes.
- The poster includes a static 452 count; if the live count changes, the exam selection UI overlays the current number. Chapter counts and settings are live.
- Test on a staging URL and verify with test accounts before production replacement. See TESTING.md.

## V3.0 documentation (retained for reference)
# Syndustry AISA Online Pre-Exam V3.0 — Membership Edition
29 December 2026 | Implemented prototype, not deployed.

## สำคัญ — ชุด WEBSITE เท่านั้น
ไฟล์ index.html, style.css, membership.js, app.js และ .nojekyll เป็นหน้าเว็บ ไม่รวมคลังข้อสอบและ SQL ห้ามนำชุด PRIVATE BACKEND หรือ questions.json ขึ้น public repository หรือ web root เด็ดขาด
Project URL และ publishable key ที่ผู้ใช้ส่งมาถูกตั้งค่าไว้ใน membership.js แล้ว ไม่มี secret key, service_role key หรือ database password

## ขั้นที่ 1: ติดตั้งฐานข้อมูล
แตก ZIP ชุด PRIVATE BACKEND และทำตาม README ในชุดนั้นก่อน ทดสอบ SQL ให้ผ่าน

## ขั้นที่ 2: เปิดหน้าเว็บไซต์เฉพาะบนเครื่อง
แตก ZIP นี้ลงโฟลเดอร์ใหม่ เปิด Terminal/Command Prompt ณ โฟลเดอร์ที่มี index.html แล้วรัน:
    python -m http.server 8000 --bind 127.0.0.1
เปิด http://localhost:8000/ ในเบราว์เซอร์ (หรือ http://127.0.0.1:8000/ แต่ URL ที่ใช้กับ Auth ต้องตรงกัน)
หาก Windows ใช้คำสั่ง py แทน python ให้รัน py -m http.server 8000 --bind 127.0.0.1
ห้ามดับเบิลคลิกเปิดเป็น file:// สำหรับทดสอบ Auth
หยุด server ด้วย Ctrl+C
ใช้เครื่องมือ static HTTP server อื่นได้ ไม่ต้องติดตั้ง Python หากมีอยู่แล้ว

## ขั้นที่ 3: Supabase Auth → URL Configuration
สำหรับทดสอบ เพิ่ม http://localhost:8000/ ใน Redirect URLs และตั้ง Site URL ให้ตรงกับ URL ที่ใช้ทดสอบ
ก่อนขึ้น production ตั้งทั้งสองค่าเป็น HTTPS URL จริง หลีกเลี่ยง wildcard ที่กว้าง
เปิด Email/password provider, Confirm email; ทดสอบ reset/confirmation จริง
Supabase default SMTP จำกัดผู้รับเฉพาะอีเมลทีมโครงการและ rate limit จึงต้องตั้ง custom SMTP ก่อนให้ลูกค้าจริงสมัคร (ไม่เปิดบริการเสียเงินโดยอัตโนมัติ)
https://supabase.com/docs/guides/auth/redirect-urls
https://supabase.com/docs/guides/auth/auth-smtp

## ขั้นที่ 4: Acceptance tests
ใช้บัญชี Test Member และ Administrator ที่สร้างไว้แล้ว ไม่ต้องส่งรหัสผ่านให้ใคร
- ไม่ login: เห็นหน้า Login เท่านั้น ไม่มี request ไปยังคลังข้อสอบ
- Test Member (active จาก TEST-AISA-001): เข้าหน้าสมาชิก แล้วเข้าสอบ เลือกบท/จำนวน ตรวจ Learning Mode เฉลยหลังตอบแต่ละข้อ และ Exam Mode เฉลยเมื่อส่งชุด คะแนนแยกบท ประวัติอุปกรณ์ และฝึกซ้ำเฉพาะข้อผิด
- Admin: Login ด้วยบัญชีบริษัท เห็นแดชบอร์ด ตรวจรายการ TEST-AISA-001 (ไม่นับยอดรายได้) และรายชื่อสมาชิก
- สร้างบัญชีทดสอบ pending เพิ่มผ่าน Supabase dashboard ตามเดิม; ต้องไม่มีปุ่มเข้าสอบ, ลอง RPC aisa_counts/aisa_start ต้องถูกปฏิเสธ
- ทดสอบแจ้งชำระเงินจำลองด้วยบัญชีทดสอบที่แยกไว้และทำความสะอาดภายหลัง; ห้ามอนุมัติเงินลูกค้าจริงถ้ายังไม่ได้ตรวจสลิป
- ทดสอบหมดอายุ/ระงับ, ผู้ใช้ทั่วไปเรียก admin RPC ได้ error, anon เรียก exam RPC ไม่ได้, session ของบัญชีอื่นใช้ไม่ได้, Exam Mode เรียก practice RPC ไม่ได้, ตรวจ API responses ว่าไม่มี answer ก่อนเวลา
- ทดสอบ signup, email verification, password reset, mobile/desktop, network failures, token refresh และ logout
- ตรวจสอบคำตอบวิชาการตาม Rev1a ก่อนจำหน่าย

## ข้อจำกัด / การตัดสินใจ
- โจทย์สุ่มบน server (uniform random โดยไม่ซ้ำในชุด), grading บน server; ไม่มีการเปลี่ยนคำถาม/เฉลยต้นฉบับ; ยังไม่ได้ตรวจทุกเฉลยเชิงวิชาการ
- สมาชิกที่มีสิทธิสามารถเลือกทุกข้อหรือเก็บโจทย์ที่แสดงได้; ไม่ใช่ DRM และไม่รับประกันการป้องกันคัดลอก 100%
- Login ใช้ Supabase Auth REST API; token อยู่ในหน่วยความจำ ไม่เก็บ password; refresh หน้าเว็บต้อง login ใหม่; คะแนนย้อนหลังเก็บใน browser localStorage แยกตามบัญชี, ไม่ sync ข้ามเครื่อง
- Learning Mode ล็อกคำตอบฝั่ง server, Exam Mode ส่งคำตอบเมื่อจบ; ต้องออนไลน์ตลอดเพื่อเข้าถึง API; reload/ออกจากระบบทำให้ชุดที่ยังไม่ส่งหายจากหน้าเว็บ; server เก็บ attempt จึงต้องวางนโยบาย retention
- แจ้งเลขอ้างอิงและส่งสลิปทางอีเมลบริษัท; ยังไม่มี upload สลิปหรือ payment gateway. Admin ตรวจเงินจริงด้วยตนเอง; ยอด dashboard ไม่รวม TEST- และไม่ใช่กำไร
- ไม่มีการเปลี่ยนแผน Supabase หรือเปิดบริการแบบเสียเงิน; ค่า SMTP/hosting อาจเกิดขึ้น
- ก่อนเปิด production: ตั้ง MFA สำหรับ admin พร้อมบังคับ AAL2 ฝั่ง server (ยังไม่ได้พัฒนา), CAPTCHA/rate limit, privacy policy/retention, audit log, backup, ทดสอบ RLS/API จริงและทดสอบ browser จริง
- GitHub Pages มีข้อกำหนดห้ามใช้เป็น free hosting สำหรับธุรกิจออนไลน์/e-commerce/commercial SaaS. ใช้ local สำหรับทดสอบ และเลือก hosting ที่อนุญาตก่อนขายจริง: https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features
- V2.1 เดิมที่เผยแพร่แล้วมี questions.json; สำเนาเก่าอาจยังเข้าถึงได้ผ่าน Git history, cache, releases, forks และดาวน์โหลดเดิม การลบไฟล์จาก branch ล่าสุดเพียงอย่างเดียวไม่แก้ทั้งหมด ให้หยุดเผยแพร่รุ่นเก่าและตรวจสอบประวัติ/สำเนาสาธารณะโดยรักษา backup ส่วนตัว ไม่ได้แก้ GitHub จริงในงานนี้
- การทดสอบท้องถิ่น: Node syntax + API mock UI/flows และตรวจความครบถ้วนคลังข้อสอบผ่าน; ไม่ได้รัน SQL บน Supabase จริงหรือทดสอบ browser จริง (Chromium ใช้งานไม่ได้ในเครื่องพัฒนา)
