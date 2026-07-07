# ปฏิทินของฉัน (Vue + Vite)

โปรเจกต์ปฏิทินส่วนตัวสไตล์ iPhone Calendar เขียนด้วย Vue 3 + Vite แปลงมาจากไฟล์ HTML เดี่ยว โครงสร้างโค้ดถูก refactor ให้แยกเป็นส่วนๆ พร้อมพัฒนาต่อ

## โครงสร้างโปรเจกต์

```
calendar-vue/
├── index.html                 entry HTML (มี meta tag สำหรับ Add to Home Screen บน iOS)
├── vite.config.js
├── package.json
├── public/
│   └── icon.svg                ไอคอนแอป
└── src/
    ├── main.js                 จุดเริ่มแอป
    ├── App.vue                 คอมโพเนนต์หลัก คุมสถานะเดือน/วันที่ที่เลือก
    ├── style.css                CSS ตัวแปรธีม (สว่าง/มืด) และสไตล์ร่วม
    ├── data/
    │   ├── holidays.js          วันหยุด/วันสำคัญของไทย (แก้/เพิ่มปีอื่นได้ที่นี่)
    │   └── constants.js         ชื่อเดือน, ชื่อวัน, พาเลตสี event
    ├── utils/
    │   └── date.js              ฟังก์ชันสร้างตารางปฏิทินรายเดือน
    ├── composables/
    │   ├── useTheme.js          state ธีมสว่าง/มืด (persist ผ่าน localStorage)
    │   └── useEvents.js         state กิจกรรมทั้งหมด (persist ผ่าน localStorage)
    └── components/
        ├── CalendarHeader.vue   หัวข้อเดือน/ปี + ปุ่มต่างๆ
        ├── WeekdaysRow.vue      แถวชื่อวันในสัปดาห์
        ├── CalendarGrid.vue     ตารางวันในเดือน
        ├── DayDetail.vue        รายละเอียดของวันที่เลือก + รายการกิจกรรม
        ├── EventSheet.vue       ฟอร์ม bottom sheet เพิ่มกิจกรรม
        └── ColorPicker.vue      ปุ่มเลือกสีของกิจกรรม
```

## วิธีใช้งาน (พัฒนาบนคอมพิวเตอร์)

ต้องมี [Node.js](https://nodejs.org) ติดตั้งไว้ก่อน (แนะนำเวอร์ชัน 18 ขึ้นไป)

```bash
# ติดตั้ง dependencies
npm install

# รันโหมดพัฒนา (แก้โค้ดแล้วเห็นผลทันที)
npm run dev
# แล้วเปิด http://localhost:5173 ในเบราว์เซอร์

# สร้างไฟล์สำหรับใช้งานจริง จะได้โฟลเดอร์ dist/
npm run build

# ดูตัวอย่างไฟล์ที่ build แล้ว
npm run preview
```

## วิธีติดตั้งบน iPhone หลัง build เสร็จ

`npm run build` จะได้โฟลเดอร์ `dist/` ซึ่งเป็นเว็บแอปแบบ static ธรรมดา นำไปโฮสต์ที่ไหนก็ได้ เช่น GitHub Pages, Netlify, Vercel หรือ Cloudflare Pages (ฟรีทั้งหมด) จากนั้น:

1. เปิดลิงก์เว็บที่ได้ด้วย **Safari** บน iPhone
2. กดปุ่มแชร์ (สี่เหลี่ยมมีลูกศรชี้ขึ้น)
3. เลือก **"เพิ่มไปยังหน้าจอโฮม" (Add to Home Screen)**

ข้อมูลกิจกรรมเก็บด้วย `localStorage` ในเครื่องผู้ใช้เท่านั้น ไม่มีการส่งข้อมูลขึ้นเซิร์ฟเวอร์ใดๆ

## จุดที่แก้ไข/ต่อยอดได้ง่าย

- **เพิ่มวันหยุดปีอื่น**: แก้ที่ `src/data/holidays.js` เพิ่ม object ปีใหม่คล้าย `SPECIFIC_2026`
- **เพิ่มสี event**: แก้ array `EVENT_COLORS` ใน `src/data/constants.js`
- **แก้ธีมสี**: แก้ CSS variables ใน `src/style.css` ที่ `:root[data-theme='dark']` และ `:root[data-theme='light']`
- **เพิ่มฟีเจอร์ใหม่** เช่น แจ้งเตือน, มุมมองรายสัปดาห์, ซิงก์ข้ามเครื่อง: เพิ่ม composable ใหม่ใน `src/composables/` แล้วต่อเข้ากับ `App.vue`
