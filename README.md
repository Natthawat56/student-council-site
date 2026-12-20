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
