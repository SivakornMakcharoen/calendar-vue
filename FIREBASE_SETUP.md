# ตั้งค่า Sync ข้ามอุปกรณ์ด้วย Firebase

ทำตามขั้นตอนนี้ครั้งเดียว แล้วจะใช้ sync ได้ตลอด (ฟรี ไม่ต้องผูกบัตร)

## 1. สร้างโปรเจกต์ Firebase
1. ไปที่ https://console.firebase.google.com แล้วล็อกอินด้วย Google account
2. กด **Add project** ตั้งชื่ออะไรก็ได้ (ปิด Google Analytics ก็ได้ ไม่จำเป็นสำหรับแอปนี้)
3. รอสักครู่ให้โปรเจกต์สร้างเสร็จ

## 2. เปิดใช้งาน Firestore Database
1. ในเมนูซ้าย ไปที่ **Build > Firestore Database**
2. กด **Create database**
3. เลือก **Start in production mode** แล้วเลือก location ใกล้ๆ (เช่น asia-southeast1)

## 3. ตั้งค่า Security Rules
ไปที่แท็บ **Rules** ในหน้า Firestore แล้ววางกฎนี้แทนของเดิม กด **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /events/{eventId} {
      allow read, write: if true;
    }
  }
}
```

> **หมายเหตุด้านความปลอดภัย:** กฎนี้เปิดให้ใครก็ตามที่มีค่า config ของโปรเจกต์อ่าน/เขียนข้อมูลได้
> ความปลอดภัยของปฏิทินคุณจึงขึ้นอยู่กับ **"รหัสซิงค์"** ที่คุณตั้งเอง (ไม่ใช่ระบบล็อกอิน)
> ใครก็ตามที่รู้รหัสซิงค์จะเห็น/แก้ไขข้อมูลของรหัสนั้นได้ ควรใช้รหัสที่เดายาก และไม่แชร์ให้คนอื่น

## 4. สร้างเว็บแอปเพื่อรับค่า config
1. ไปที่ไอคอนเฟือง (⚙) มุมซ้ายบน > **Project settings**
2. เลื่อนลงมาที่ **Your apps** กดไอคอน **</>** (Web)
3. ตั้งชื่อแอปอะไรก็ได้ กด **Register app** (ไม่ต้องติ๊ก Firebase Hosting)
4. จะเห็นโค้ด `firebaseConfig = { apiKey: ..., authDomain: ..., ... }` คัดลอกค่าทั้งหมด

## 5. ใส่ค่า config ในโปรเจกต์
เปิดไฟล์ `src/firebaseConfig.js` แล้ววางค่าที่คัดลอกมา:

```js
export const firebaseConfig = {
  apiKey: 'AIzaSy...',
  authDomain: 'your-project.firebaseapp.com',
  projectId: 'your-project',
  storageBucket: 'your-project.appspot.com',
  messagingSenderId: '123456789',
  appId: '1:123456789:web:abcdef',
}
```

## 6. ติดตั้ง dependency แล้วรันแอป
```bash
npm install
npm run dev
```

## 7. ใช้งาน sync ในแอป
1. เปิดแอป กดไอคอนก้อนเมฆ (☁) ที่ header
2. กด **สุ่มรหัสใหม่** เพื่อสร้างรหัสซิงค์ หรือพิมพ์รหัสเอง แล้วกด **เชื่อมต่อ**
3. เปิดแอปในอุปกรณ์อีกเครื่อง กดไอคอนก้อนเมฆเหมือนกัน แล้วพิมพ์**รหัสเดียวกัน** กด **เชื่อมต่อ**
4. ตั้งแต่นั้นกิจกรรมที่เพิ่ม/ลบในเครื่องไหน จะขึ้นในทุกเครื่องที่ใช้รหัสเดียวกันแบบเรียลไทม์ (ผ่าน Firestore realtime listener)

หากยังไม่ตั้งค่า Firebase แอปจะยังใช้งานได้ตามปกติ แค่ข้อมูลจะเก็บอยู่ในเครื่องนั้นๆ เท่านั้น (แบบเดิม)

## ลิมิตของ free tier (Spark plan)
Firestore ฟรีให้ 1GB storage, 50,000 reads/วัน และ 20,000 writes/วัน — สำหรับปฏิทินส่วนตัวคนเดียวหรือใช้กันไม่กี่คน ถือว่าเหลือเฟือ ไม่มีทางใช้ถึงลิมิตนี้
