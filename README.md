# เว็บพรรคสภานักเรียน (Flask + HTML)

## รัน
```bash
pip install -r requirements.txt
ADMIN_TOKEN=ตั้งรหัสลับเอง python app.py
```
เปิด http://localhost:5000 · หน้าแอดมินอยู่ที่ http://localhost:5000/#/admin (ใส่ ADMIN_TOKEN)

## แก้อะไรตรงไหน
- ชื่อพรรค เบอร์ สโลแกน ข้อความ "ทำไมต้องเรา" → `CONFIG` บนสุดของ `static/app.js`
- รายชื่อฝ่าย / บทบาท → `DEPARTMENTS`, `ROLES` ใน `static/app.js`
- สมาชิก นโยบาย ประกาศ → เพิ่ม/ลบในหน้า admin (เก็บใน `data.db`, รูปอยู่ใน `uploads/`)
- สีหลักเป็น red-600 ของ Tailwind ถ้าจะเปลี่ยนสีให้ค้นแทนที่ `red-` ทั้งไฟล์

## API
| Method | Path | ต้องใช้ token |
|---|---|---|
| GET | /api/students/list, /api/students/:id | |
| POST / PUT / DELETE | /api/students, /api/students/:id (multipart, field `image`) | ✓ |
| GET | /api/policies | |
| POST / DELETE | /api/policies, /api/policies/:id (JSON) | ✓ |
| GET | /api/announcements | |
| POST / DELETE | /api/announcements, /api/announcements/:id (multipart) | ✓ |
| GET | /check-auth | ✓ |

token ส่งเป็น header `Authorization: Bearer <ADMIN_TOKEN>`

## เว็บสาธารณะ (GitHub Pages) — โฟลเดอร์ `docs/`
คนทั่วไปเปิดได้ ไม่ต้องมีบัญชีอะไร ไม่มีหน้า admin
เนื้อหาทั้งหมดอยู่ในไฟล์ `docs/index.html` ในแท็ก `<script id="site-data">` ช่วงบนของไฟล์ (ไฟล์เดียวจบ เปิดที่ไหนก็ได้)
- สีเว็บ → `theme`: `main` สีหลัก (navbar แบนเนอร์), `bg` พื้นหลัง, `accent` ปุ่มและเส้นเน้น, `ink` ตัวอักษร, `muted` ตัวอักษรรอง, `paper` พื้นการ์ด
- ชื่อพรรค เบอร์ สโลแกน → `site` · รูปพื้นหลังแบนเนอร์ → `site.heroImage` (ไฟล์ใน `docs/images/`, ค่าเริ่มต้น `hero.jpg`)
- สมาชิก → `members` (`id` ใช้เป็นลิงก์ เช่น `#member-president` ห้ามซ้ำ, ภาษาอังกฤษ/ตัวเลข/ขีด)
- รูป → อัปโหลดเข้า `docs/images/` แล้วใส่ชื่อไฟล์ใน `"image": "ชื่อไฟล์.jpg"`
- นโยบาย → `policies`
- ประกาศ → `announcements` เช่น `{ "title": "...", "content": "...", "date": "2026-12-20", "image": "" }`
ระวังเครื่องหมาย `,` และ `"` ให้ครบ ถ้า JSON ผิด เว็บจะขึ้นว่าโหลดข้อมูลไม่สำเร็จ
