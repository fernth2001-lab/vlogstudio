# Vlog Studio

**เป้าหมาย:** Professional AI Video Editor — เครื่องมือตัดต่อวิดีโอที่ให้ AI ช่วยวิเคราะห์และสร้างงานตัดต่อจริง ใช้งานได้บนมือถือและ Desktop

## Live app

https://fernth2001-lab.github.io/vlogstudio/

## Repository

https://github.com/fernth2001-lab/vlogstudio

## Project status

ดูรายการตรวจสอบสถานะจาก source, สิ่งที่ยังไม่ได้ทดสอบ และแผนพัฒนาระยะยาวได้ที่ [PROJECT_STATUS.md](./PROJECT_STATUS.md)

สถานะปัจจุบันโดยสรุป:
- หน้าเว็บเป็น static GitHub Pages app
- AI Gateway แยกอยู่ใน Cloudflare Worker
- Editor มีเครื่องมือพื้นฐานและ UI บางส่วนแล้ว
- ยังไม่มี AI Auto Edit pipeline ที่ apply การตัดต่อให้จริง
- Export ปัจจุบันเป็น WebM จาก browser; ยังไม่มี MP4/H.264 render engine
- ยังไม่มี multi-track editor, Undo/Redo, template library และ persistent media storage

## Architecture

- `index.html` — frontend ปัจจุบัน
- `worker.js` — AI gateway routes
- `wrangler.toml` — Cloudflare Worker configuration
- `AI_SETUP.md` — การตั้งค่า AI Gateway

GitHub Pages ให้บริการ frontend แบบ static เท่านั้น งานเรนเดอร์วิดีโอหนักและการจัดเก็บสื่อระยะยาวต้องใช้ backend/storage แยก

## AI Gateway setup

อ่าน [AI_SETUP.md](./AI_SETUP.md) ก่อนตั้งค่า Worker และเก็บ provider API keys เป็น Cloudflare Worker Secrets เท่านั้น ห้ามใส่ API keys ใน frontend, GitHub หรือไฟล์ที่เปิดเผยสาธารณะ

## Development principles

1. ฟีเจอร์ต้องทำงานจริง ไม่ใช่มีเพียงปุ่มหรือหน้าจอ
2. Preview และ Export ต้องใช้ project/timeline model เดียวกัน
3. ทดสอบบน Android และ Desktop ก่อนประกาศว่าเสร็จ
4. เก็บ API keys ไว้ฝั่ง server เท่านั้น
5. ใช้สื่อที่ผู้ใช้มีสิทธิ์ใช้งาน
