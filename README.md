# Syndustry AISA Online Pre-Exam V2.0 Lightweight — GitHub Pages Edition

หลักการลงทุน | คลังข้อสอบ Rev1a อาจารย์คมสัน สุริยะ | 17 ธันวาคม 2569

## วิธีนำขึ้น GitHub Pages

1. สร้าง repository เช่น `syndustry-aisa-pre-exam` ในบัญชี GitHub ของคุณ
2. แตก ZIP แล้วอัปโหลดไฟล์ใน ZIP ทั้งหมดไว้ที่ root ของ branch `main` (ไม่ต้องอัปโหลดไฟล์ ZIP)
3. ไปที่ Settings → Pages → Build and deployment → Source → Deploy from a branch
4. เลือก `main` และ `/(root)` แล้วกด Save
5. เปิด URL ที่ GitHub แสดงหลัง deployment สำเร็จ เช่น `https://USERNAME.github.io/syndustry-aisa-pre-exam/`

คู่มือ: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## ทดสอบบนเครื่องก่อนเผยแพร่

เปิด Terminal ในโฟลเดอร์นี้แล้วใช้ `python -m http.server 8000` จากนั้นเปิด http://localhost:8000/
(ต้องมี Python 3; ไม่ต้องติดตั้งแพ็กเกจหรือเช่าเซิร์ฟเวอร์สำหรับ GitHub Pages)
การเปิด index.html โดยดับเบิลคลิกอาจโหลด JSON ไม่ได้ เนื่องจากข้อจำกัด file:// ของเบราว์เซอร์

## คลังข้อสอบและการบำรุงรักษา

- index.html: หน้าเว็บ
- style.css: รูปแบบ
- app.js: สุ่มข้อสอบ ตรวจคะแนน ทบทวนผล และประวัติบนอุปกรณ์
- questions.json: 452 ข้อ (บท 1–6: 230, 40, 31, 5, 60, 86)
- .nojekyll: ให้ GitHub Pages เผยแพร่ไฟล์ static โดยตรง
- answer ใน JSON เป็น index เริ่มที่ 0; options มี label กับ text (รวม MathML สำหรับสมการ)
- Learning Mode: เฉลยทันที; Exam Mode: เฉลยหลังส่ง; สุ่มไม่ซ้ำภายในชุดเดียว

## ข้อจำกัดสำคัญ

เว็บไซต์ static ทำงานบนเบราว์เซอร์ทั้งหมด ไม่ส่งคะแนนไปยังเซิร์ฟเวอร์ ไม่มีบัญชีผู้เรียน
ประวัติการฝึกอยู่ใน localStorage ของเบราว์เซอร์แต่ละเครื่อง
questions.json รวมทั้งโจทย์และเฉลย และสามารถถูกดาวน์โหลดหรืออ่านได้โดยผู้เข้าถึงเว็บไซต์
ก่อนเผยแพร่สู่สาธารณะให้ตรวจสอบสิทธิการเผยแพร่คลังข้อสอบและเฉลย
หากต้องการป้องกันการนำคลังออกไปหรือเปิดขายแบบสมาชิก ควรพัฒนาระบบ backend ที่ตรวจสอบสิทธิและเฉลยฝั่งเซิร์ฟเวอร์
เฉลยอิงตาม Rev1a ไม่ได้ตรวจสอบความถูกต้องทางวิชาการใหม่ครบทุกข้อ

## V2.0 Lightweight Edition — 28 December 2026

- New navy / blue interface inspired by the supplied design, with the original Turbine logo and extracted city/portrait artwork.
- All three WebP assets are embedded as data URIs; no external image host, CDN or font dependency. Combined WebP sizes: 66,382 bytes before Base64 encoding (88,516 bytes encoded including padding).
- Chapter counts are read from the original bank (452); questions.json is byte-identical to the supplied file.
- Original exam engine, scoring, random selection, history key and MathML preserved. The home screen markup and CSS were changed; keyboard focus is restored when home controls re-render.
- Replace index.html, style.css, app.js in the repository root, commit to main. questions.json can remain unchanged if it matches this package. The old turbine.png or turbine.webp is no longer referenced, but can remain in the repository. Use Ctrl+F5 after GitHub Pages completes deployment. Preserve a backup of V1.
- Testing: Node syntax check, byte comparison, JSON answer index validation, and a VM mock-DOM test of counts, selection, question limits, sampling, feedback, scoring, flags, and history passed. Chromium executable unavailable in the development environment; actual visual/browser interaction and mobile layout require confirmation on the user's browser before publication.
- Standalone HTML delivered separately for local preview; it includes the whole original question bank and needs no additional files. Its localStorage history may be separate from the hosted website. Do not upload it as a replacement unless intentionally using the single-file variant.
- Deployment status: not deployed. Security and academic caveats of V1 remain: bank and answers are publicly downloadable from the GitHub Pages site, and existing question content/answers have not been independently revalidated.
