# Vlog Studio — Project Status & Master Checklist

เป้าหมายผลิตภัณฑ์: **Professional AI Video Editor** ใช้งานได้บน Android, iPhone และ Desktop โดยให้ AI ช่วยวางแผนและตัดต่อจริง ไม่ใช่เพียงหน้าจอสาธิต

อัปเดตจากการตรวจ source code ของ branch `main` วันที่ 2026-11-29
Commit ที่ตรวจ: `20d8cdb7e5de171bca6e78a96b50a1d2f0233f23`

## ความหมายของสถานะ

- **พบในโค้ด** — มีโค้ดหรือ UI รองรับ แต่ยังไม่ถือว่าผ่านการทดสอบบนอุปกรณ์จริง
- **ทำงานจริงที่ยืนยันแล้ว** — มีผลทดสอบ runtime ที่ยืนยันได้
- **ยังขาด** — ไม่พบ implementation ที่เพียงพอใน source ปัจจุบัน
- **ต้องตรวจเพิ่ม** — มี implementation บางส่วน แต่ยังมีข้อจำกัดหรือยังตรวจ runtime ไม่ได้

> ข้อจำกัดของการตรวจรอบนี้: ตรวจ source code และสถานะ GitHub Pages workflow เท่านั้น ไม่สามารถยืนยันการทำงานจริงของ Worker, API Secrets, Android browser, การเล่นสื่อ หรือไฟล์ที่ Export ได้

## สรุปสถานะปัจจุบัน

| พื้นที่ | สถานะจาก source | หมายเหตุ |
|---|---|---|
| GitHub Pages deployment | ทำงานจริงที่ยืนยันแล้ว (เฉพาะ workflow) | Pages build run #55 สำเร็จ ไม่ใช่การทดสอบทุกฟีเจอร์ |
| Responsive UI / Preview ratios | พบในโค้ด | มี 9:16, 16:9, 1:1, 4:5 และ fullscreen handler |
| Import video | พบในโค้ด | ใช้ file input และ object URLs |
| Clip queue | พบในโค้ด | เพิ่ม/ลบ/เลือก/เลื่อนลำดับคลิป |
| Timeline | พบในโค้ดบางส่วน | เป็น scene cards ไม่ใช่ multi-track timeline จริง |
| Split / keep / discard | พบในโค้ดบางส่วน | แบ่งช่วงเฉพาะคลิปที่กำลังเลือก ไม่ใช่ระบบตัดทุกคลิปแบบ non-destructive |
| Overlay video | พบในโค้ดบางส่วน | มีการวาด overlay ผ่าน canvas |
| Captions / emojis / filters / BGM / SFX | พบในโค้ด | ยังต้องทดสอบการซิงก์และ Export |
| Transition | พบในโค้ดบางส่วน | มีการวาด transition ระหว่างคลิป ต้องทดสอบภาพ/เสียงและการ Export |
| AI text / script / hook | พบในโค้ด | UI เรียก `/api/ai` |
| AI image understanding | พบใน Worker | Worker รองรับภาพ แต่ UI ปัจจุบันไม่ได้ส่งภาพเฟรมจากคลิปใน flow หลัก |
| AI Auto Edit | ยังขาด | ยังไม่พบ pipeline วิเคราะห์คลิปแล้วสร้าง edit decision/timeline อัตโนมัติ |
| AI transcription | พบใน Worker เท่านั้น | มี `/api/transcribe` แต่ไม่พบการเรียกจาก UI |
| AI TTS | พบในโค้ด | UI เรียก `/api/tts`; ต้องตรวจ secrets และทดสอบจริง |
| Project save/load | พบในโค้ดบางส่วน | JSON เก็บชื่อไฟล์/การตั้งค่า ไม่ได้ฝังไฟล์สื่อ; ต้องเลือกสื่อต้นฉบับใหม่ |
| MP4 / H.264 export | ยังขาด | Export ปัจจุบันใช้ MediaRecorder และ WebM |
| FFmpeg render engine | ยังขาด | ไม่พบ FFmpeg dependency หรือ render service |
| Multi-track editor | ยังขาด | ไม่มี video/audio/text tracks ที่แก้ไขอิสระได้ครบ |
| Undo / Redo | ยังขาด | ไม่พบ command history |
| Template library | ยังขาด | ไม่พบระบบจัดการเทมเพลตที่ใช้งานได้ครบ |
| YouTube URL import | ยังขาด | ไม่พบ flow นำเข้า URL ที่มีสิทธิ์ใช้งาน |
| Persistent cloud project/media storage | ยังขาด | ไม่พบ database หรือ object storage integration |
| Automated tests | ยังขาด | ไม่พบ test suite หรือ package manifest ใน root |

## Inventory ของ branch main

ไฟล์หลักที่พบ:
- `index.html` — หน้าเว็บและ logic หลักรวมอยู่ในไฟล์เดียว
- `worker.js` — Cloudflare Worker AI gateway
- `wrangler.toml` — Worker configuration
- `AI_SETUP.md` — วิธีตั้งค่า AI Gateway
- `backups/index-before-v2.html` — backup เดิม
- `README.md` — เอกสารโครงการ (จะขยายให้ใช้งานได้)

ไม่พบ `package.json`, โครงสร้าง frontend build, automated test suite, backend render service หรือ media storage configuration ใน root ณ commit ที่ตรวจ

## รายการฟีเจอร์ละเอียด

### 1. Import & Media
- [x] พบ file input สำหรับวิดีโอหลายไฟล์
- [x] พบ queue เพิ่ม/เลือก/ลบ/เรียงลำดับคลิป
- [ ] ยังไม่มี drag-and-drop upload ที่ยืนยันบนมือถือ
- [ ] ยังไม่มีการตรวจสอบ/แปลง codec อย่างเป็นระบบ
- [ ] ยังไม่มี persistent media library
- [ ] ยังไม่มี URL import workflow สำหรับสื่อที่ผู้ใช้มีสิทธิ์ใช้งาน

### 2. AI Auto Edit
- [x] พบ AI text endpoint และ UI สร้าง hook/script
- [x] Worker รองรับส่งภาพให้ AI ได้
- [ ] ยังไม่มีการดึงเฟรมจากทุกคลิปเพื่อวิเคราะห์ใน UI
- [ ] ยังไม่มี scene/shot scoring pipeline
- [ ] ยังไม่มี edit decision list (EDL) หรือ JSON timeline ที่ AI สร้างและตรวจสอบได้
- [ ] ยังไม่มีการ apply AI edit ลง Timeline จริง
- [ ] ยังไม่มีคำสั่งภาษาธรรมชาติสำหรับแก้โปรเจกต์ที่เชื่อมกับ edit operations

### 3. Timeline & Editing
- [x] พบ scene list และการเรียงคลิป
- [x] พบ split/keep/discard สำหรับคลิปที่ active
- [ ] ยังไม่มี multi-track timeline จริง
- [ ] ยังไม่มี trim handles และ clip-level in/out สำหรับทุกคลิป
- [ ] ยังไม่มี audio/text tracks ที่จัดการอิสระ
- [ ] ยังไม่มี ripple edit, snapping, grouping, copy/paste
- [ ] ยังไม่มี Undo/Redo history

### 4. Preview & Canvas
- [x] พบ canvas preview และตัวเลือก 9:16, 16:9, 1:1, 4:5
- [x] พบ fullscreen handler
- [ ] ยังไม่ยืนยันความตรงกันของ Preview กับ exported output
- [ ] ยังไม่มี preview quality controls หรือ proxy workflow
- [ ] ยังไม่ยืนยันการลากวางข้อความ/overlay แบบ editor handles ครบถ้วน

### 5. Captions, Graphics & Effects
- [x] พบ caption overlay, emoji/image overlay, filters และ SFX markers
- [ ] ยังไม่มี auto-caption flow ที่เชื่อม transcription API จาก UI
- [ ] ยังไม่มี subtitle track editor พร้อม timing/word-level sync
- [ ] ยังไม่มี keyframes และ animation controls ครบ
- [ ] ยังไม่มี effect stack ที่แก้ไขย้อนหลังได้

### 6. Audio
- [x] พบ BGM, volume controls, TTS player และ Web Audio routing
- [ ] ยังไม่มี waveform timeline
- [ ] ยังไม่มี audio clip trimming และ crossfade editor
- [ ] ยังไม่มี ducking/sidechain automation ที่ทดสอบแล้ว
- [ ] ยังไม่ยืนยันการ sync เสียงทุกแทร็กในไฟล์ Export

### 7. Transitions
- [x] พบตัวเลือก cut/fade/wipe/slide/zoom
- [ ] ยังไม่ยืนยัน transition ระหว่างทุก segment
- [ ] ยังไม่มี audio crossfade ที่สมบูรณ์
- [ ] ยังไม่ยืนยันการเรนเดอร์ transition ในทุก output

### 8. Script & Voice
- [x] พบ AI hook/script UI
- [x] พบ TTS UI และ Worker route
- [x] พบ transcription route ใน Worker
- [ ] ยังไม่มีการผูก transcription กับ subtitle editor
- [ ] ยังไม่มี voice track editor และการจัดวางเสียงอัตโนมัติที่สมบูรณ์

### 9. Templates
- [ ] ยังไม่มี template browser/library
- [ ] ยังไม่มี save/apply/edit template workflow
- [ ] ยังไม่มี template import/export

### 10. Export
- [x] พบ MediaRecorder export เป็น WebM
- [ ] ยังไม่มี MP4/H.264 export pipeline
- [ ] ยังไม่มี FFmpeg render engine
- [ ] ยังไม่มี render queue/background jobs
- [ ] ยังไม่มีตัวเลือก bitrate/codec/quality ที่ครบ
- [ ] ยังไม่มี automated output validation

### 11. Backend & AI
- [x] พบ Worker routes: `/api/health`, `/api/ai`, `/api/transcribe`, `/api/tts`
- [x] พบ OpenAI/Gemini provider selection/fallback ใน source
- [ ] ยังไม่ยืนยันว่า Worker production ใช้ source ล่าสุด
- [ ] ยังไม่ยืนยันว่า API secrets ถูกตั้งค่าและ provider ตอบกลับจริง
- [ ] ยังไม่มี job orchestration สำหรับงาน render/AI ที่ยาว
- [ ] ยังไม่มี usage metering และ spending guard ที่เข้มงวด

### 12. Projects & Storage
- [x] พบ JSON settings export/import
- [ ] ยังไม่มี project database
- [ ] ยังไม่มี upload storage สำหรับสื่อและ proxy
- [ ] ยังไม่มี restore project แบบไม่ต้องเลือกไฟล์ใหม่
- [ ] ยังไม่มี autosave/version history

### 13. Mobile UX
- [x] พบ responsive CSS และ mobile layout rules
- [ ] ยังไม่มีผลทดสอบบน Android จริง
- [ ] ยังไม่ยืนยัน touch reorder และ gesture interactions
- [ ] ยังไม่มี background upload/resume
- [ ] ยังไม่มี memory/performance test กับคลิปยาว

### 14. Quality & Release
- [x] GitHub Pages workflow ล่าสุดที่ตรวจจบด้วย success
- [ ] ยังไม่มี automated unit/integration tests
- [ ] ยังไม่มี end-to-end smoke test
- [ ] ยังไม่มี browser/device compatibility matrix
- [ ] ยังไม่มี release checklist และ regression suite

## Roadmap

### Phase 0 — Stabilize & Verify
- [x] ตรวจ repository inventory และ current source
- [x] แยก feature ที่พบใน source ออกจาก feature ที่ยืนยัน runtime
- [x] เพิ่ม automated syntax/ID checks และ smoke tests (GitHub Actions quality check ผ่าน run #1)
- [ ] ตรวจ production Worker health และ provider readiness
- [ ] ทำ baseline test บน Android และ Desktop

### Phase 1 — Editing Foundation
- [ ] แยก frontend modules ออกจาก monolithic HTML
- [ ] สร้าง canonical project schema และ media asset registry
- [ ] ทำ clip-level in/out และ multi-clip segment model
- [ ] ทำ multi-track timeline พร้อม touch interactions
- [ ] ทำ Undo/Redo command history
- [ ] ทำ preview renderer ที่ใช้ timeline เดียวกับ export

### Phase 2 — AI Auto Edit
- [ ] สร้าง frame extraction pipeline จาก local clips
- [ ] ส่ง keyframes พร้อม metadata ให้ AI
- [ ] สร้าง structured edit decision list
- [ ] ตรวจสอบ/แก้ EDL ก่อน apply
- [ ] Apply cuts, ordering, captions, transitions และ music cues ลง project
- [ ] เพิ่ม natural-language edit commands

### Phase 3 — Audio, Captions & Creative Tools
- [ ] เชื่อม transcription API กับ subtitle editor
- [ ] ทำ word/phrase timing และ caption styles
- [ ] ทำ waveform, audio trimming, fades และ ducking
- [ ] เพิ่ม effect/keyframe system
- [ ] เชื่อม TTS เป็น audio clips บน timeline

### Phase 4 — Render & Export
- [ ] เลือกและติดตั้ง render architecture ที่รองรับ MP4/H.264
- [ ] ทำ render queue และ progress reporting
- [ ] ทำ export profiles 9:16, 16:9, 1:1, 4:5
- [ ] ตรวจ audio/video sync และ output integrity
- [ ] ทดสอบ export บนมือถือและ desktop

### Phase 5 — Templates & Project Storage
- [ ] ทำ template library
- [ ] Save/apply/import/export templates
- [ ] เพิ่ม project persistence และ media storage
- [ ] Autosave, restore และ version history

### Phase 6 — Production Hardening
- [ ] Performance/memory optimization
- [ ] Security, API usage limits และ cost controls
- [ ] Cross-browser/device tests
- [ ] Accessibility และ onboarding
- [ ] Release readiness review

## เกณฑ์ Definition of Done

ฟีเจอร์จะไม่ถูกทำเครื่องหมายว่าเสร็จเพียงเพราะมีปุ่มหรือมีโค้ด ต้องผ่านเกณฑ์ที่เกี่ยวข้อง:
1. ใช้งานจาก UI ได้จริง
2. มี success/error states ที่ชัดเจน
3. ทำงานกับ project state เดียวกับ Preview และ Export
4. ทดสอบบน Android และ Desktop ตามที่เกี่ยวข้อง
5. ไม่ทำให้ฟีเจอร์เดิมเสีย
6. มี test หรือขั้นตอนทดสอบซ้ำได้

## ข้อจำกัดและความปลอดภัย

- ใช้เฉพาะไฟล์/วิดีโอที่ผู้ใช้มีสิทธิ์ใช้งาน
- API keys ต้องเก็บเป็น Worker Secrets เท่านั้น ห้ามฝังใน frontend หรือ repository
- GitHub Pages เป็น static hosting; งานเรนเดอร์หนักและ media persistence ต้องใช้ backend/storage แยก
- ไม่ถือว่า Worker production ใช้งานได้จนกว่าจะตรวจ health และเรียก provider จริงสำเร็จ
