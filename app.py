"""เว็บพรรคสภานักเรียน: Flask + SQLite
รัน:  pip install -r requirements.txt  แล้ว  ADMIN_TOKEN=รหัสลับ python app.py
"""
import json
import os
import secrets
import sqlite3
import uuid
from functools import wraps

from flask import Flask, g, jsonify, request, send_from_directory

BASE = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE, "data.db")
UPLOAD_DIR = os.path.join(BASE, "uploads")
ALLOWED_IMG = {".jpg", ".jpeg", ".png", ".webp", ".gif"}

ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN") or secrets.token_urlsafe(16)

app = Flask(__name__, static_folder="static", static_url_path="")
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024  # รูปไม่เกิน 5 MB
os.makedirs(UPLOAD_DIR, exist_ok=True)

SCHEMA = """
CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  firstName TEXT NOT NULL, lastName TEXT, nickname TEXT,
  classroom TEXT, department TEXT, role TEXT DEFAULT 'กรรมการ',
  bio TEXT, experience TEXT DEFAULT '[]', image_url TEXT,
  sort_order INTEGER DEFAULT 100
);
CREATE TABLE IF NOT EXISTS policies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  department TEXT NOT NULL, title TEXT NOT NULL, description TEXT
);
CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL, content TEXT, image_url TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
"""


def db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(_exc):
    conn = g.pop("db", None)
    if conn:
        conn.close()


def rows(cur):
    return [dict(r) for r in cur.fetchall()]


def ok(data=None, status=200):
    return jsonify({"status": status, "data": data}), status


def err(message, status=400):
    return jsonify({"status": status, "message": message}), status


def admin_only(fn):
    @wraps(fn)
    def wrapper(*a, **kw):
        auth = request.headers.get("Authorization", "")
        if not secrets.compare_digest(auth, f"Bearer {ADMIN_TOKEN}"):
            return err("Unauthorized", 401)
        return fn(*a, **kw)
    return wrapper


def save_image(field="image"):
    f = request.files.get(field)
    if not f or not f.filename:
        return None
    ext = os.path.splitext(f.filename)[1].lower()
    if ext not in ALLOWED_IMG:
        raise ValueError("รองรับเฉพาะไฟล์รูป jpg png webp gif")
    name = f"{uuid.uuid4().hex}{ext}"
    f.save(os.path.join(UPLOAD_DIR, name))
    return f"/uploads/{name}"


# ---------- หน้าเว็บ ----------
@app.get("/")
def index():
    return send_from_directory(app.static_folder, "index.html")


@app.get("/uploads/<path:name>")
def uploads(name):
    return send_from_directory(UPLOAD_DIR, name)


@app.get("/check-auth")
@admin_only
def check_auth():
    return ok(True)


# ---------- สมาชิก ----------
STUDENT_FIELDS = ["firstName", "lastName", "nickname", "classroom",
                  "department", "role", "bio", "sort_order"]


def student_out(r):
    r = dict(r)
    r["experience"] = json.loads(r.get("experience") or "[]")
    return r


@app.get("/api/students/list")
def list_students():
    cur = db().execute("SELECT * FROM students ORDER BY sort_order, id")
    return ok([student_out(r) for r in cur.fetchall()])


@app.get("/api/students/<int:sid>")
def get_student(sid):
    r = db().execute("SELECT * FROM students WHERE id=?", (sid,)).fetchone()
    return ok(student_out(r)) if r else err("ไม่พบข้อมูลสมาชิก", 404)


def student_values():
    vals = {k: request.form.get(k) for k in STUDENT_FIELDS if request.form.get(k) is not None}
    if "experience" in request.form:
        exp = json.loads(request.form["experience"] or "[]")
        vals["experience"] = json.dumps(exp, ensure_ascii=False)
    img = save_image()
    if img:
        vals["image_url"] = img
    return vals


@app.post("/api/students")
@admin_only
def create_student():
    try:
        vals = student_values()
    except ValueError as e:
        return err(str(e))
    if not vals.get("firstName"):
        return err("ต้องใส่ชื่อ")
    cols = ",".join(vals)
    cur = db().execute(f"INSERT INTO students ({cols}) VALUES ({','.join('?' * len(vals))})",
                       list(vals.values()))
    db().commit()
    return ok({"id": cur.lastrowid}, 201)


@app.put("/api/students/<int:sid>")
@admin_only
def update_student(sid):
    try:
        vals = student_values()
    except ValueError as e:
        return err(str(e))
    if vals:
        sets = ",".join(f"{k}=?" for k in vals)
        db().execute(f"UPDATE students SET {sets} WHERE id=?", [*vals.values(), sid])
        db().commit()
    return ok({"id": sid})


@app.delete("/api/students/<int:sid>")
@admin_only
def delete_student(sid):
    db().execute("DELETE FROM students WHERE id=?", (sid,))
    db().commit()
    return ok()


# ---------- นโยบาย ----------
@app.get("/api/policies")
def list_policies():
    return ok(rows(db().execute("SELECT * FROM policies ORDER BY id")))


@app.post("/api/policies")
@admin_only
def create_policy():
    d = request.get_json(force=True)
    if not d.get("title") or not d.get("department"):
        return err("ต้องใส่ชื่อนโยบายและฝ่าย")
    cur = db().execute("INSERT INTO policies (department,title,description) VALUES (?,?,?)",
                       (d["department"], d["title"], d.get("description", "")))
    db().commit()
    return ok({"id": cur.lastrowid}, 201)


@app.delete("/api/policies/<int:pid>")
@admin_only
def delete_policy(pid):
    db().execute("DELETE FROM policies WHERE id=?", (pid,))
    db().commit()
    return ok()


# ---------- ประกาศ ----------
@app.get("/api/announcements")
def list_announcements():
    return ok(rows(db().execute("SELECT * FROM announcements ORDER BY created_at DESC")))


@app.post("/api/announcements")
@admin_only
def create_announcement():
    try:
        img = save_image()
    except ValueError as e:
        return err(str(e))
    title = request.form.get("title")
    if not title:
        return err("ต้องใส่หัวข้อ")
    cur = db().execute("INSERT INTO announcements (title,content,image_url) VALUES (?,?,?)",
                       (title, request.form.get("content", ""), img))
    db().commit()
    return ok({"id": cur.lastrowid}, 201)


@app.delete("/api/announcements/<int:aid>")
@admin_only
def delete_announcement(aid):
    db().execute("DELETE FROM announcements WHERE id=?", (aid,))
    db().commit()
    return ok()


# ---------- ข้อมูลตัวอย่าง (แก้ได้จากหน้า admin) ----------
def seed():
    conn = sqlite3.connect(DB_PATH)
    conn.executescript(SCHEMA)
    if conn.execute("SELECT COUNT(*) FROM students").fetchone()[0] == 0:
        members = [
            ("ผู้สมัคร", "ประธาน", "ตัวอย่าง", "ม.5/1", "คณะบริหารสูงสุด", "ประธานพรรค",
             "แก้ข้อความแนะนำตัวได้ที่หน้า admin", 1),
            ("ผู้สมัคร", "รองประธาน", "ตัวอย่าง2", "ม.5/2", "คณะบริหารสูงสุด", "รองประธานพรรค", "", 2),
            ("สมาชิก", "ฝ่ายกิจกรรม", "ตัวอย่าง3", "ม.4/1", "ฝ่ายกิจกรรม", "กรรมการ", "", 10),
            ("สมาชิก", "ฝ่ายวิชาการ", "ตัวอย่าง4", "ม.4/3", "ฝ่ายวิชาการ", "กรรมการ", "", 10),
        ]
        exp = json.dumps([{"year": "2568", "title": "ตัวอย่างผลงาน",
                           "description": "อธิบายงานที่เคยทำ"}], ensure_ascii=False)
        conn.executemany(
            "INSERT INTO students (firstName,lastName,nickname,classroom,department,role,bio,sort_order,experience)"
            " VALUES (?,?,?,?,?,?,?,?,?)", [m + (exp,) for m in members])
    if conn.execute("SELECT COUNT(*) FROM policies").fetchone()[0] == 0:
        conn.executemany("INSERT INTO policies (department,title,description) VALUES (?,?,?)", [
            ("ฝ่ายกิจกรรม", "ประกวด Cover Dance", "เปิดให้นักเรียนจับทีมแข่งเต้น ทีมที่ชนะได้เกียรติบัตร"),
            ("ฝ่ายวิชาการ", "คลังข้อสอบออนไลน์", "รวบรวมสรุปบทเรียนและข้อสอบเก่าไว้ในเว็บเดียว"),
            ("ฝ่ายการเงิน", "งบประมาณโปร่งใส", "เปิดเผยรายรับรายจ่ายของสภาทุกเดือน"),
            ("ฝ่ายกีฬา", "แข่ง e-sport", "จัดแข่งเกมให้ทุกคนมีส่วนร่วม"),
            ("ฝ่ายสวัสดิการ", "กล่องยาฉุกเฉิน", "มีชุดปฐมพยาบาลพร้อมใช้ที่ห้องสภา"),
            ("ฝ่ายประชาสัมพันธ์", "สรุปข่าวหน้าเสาธง", "สรุปเรื่องสำคัญหน้าเสาธงลงโซเชียลทุกวัน"),
            ("ฝ่ายเลขานุการ", "บันทึกการประชุมออนไลน์", "เผยแพร่บันทึกการประชุมให้ทุกคนอ่านได้"),
            ("ฝ่ายบริหาร", "รับฟังทุกเสียง", "เปิดฟอร์มรับเรื่องร้องเรียนและข้อเสนอแนะ"),
        ])
    conn.commit()
    conn.close()


seed()

if __name__ == "__main__":
    if not os.environ.get("ADMIN_TOKEN"):
        print(f"\n  ยังไม่ได้ตั้ง ADMIN_TOKEN ใช้รหัสชั่วคราวนี้เข้าหน้า admin: {ADMIN_TOKEN}\n")
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=False)
