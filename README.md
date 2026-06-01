# ระบบจัดการสต๊อกอะไหล่ (Stock Management System)

ระบบจัดการสต๊อกอะไหล่รถยนต์ สำหรับบริหารจัดการสินค้า พนักงาน และคำร้องขอเบิกอะไหล่ภายในองค์กร

---

## Tech Stack

| ส่วน | เทคโนโลยี |
|------|-----------|
| Frontend | Vue.js 3, Vue Router 4, Axios, Chart.js, SweetAlert2 |
| Backend | Node.js, Express.js 5 |
| Database | MongoDB (Mongoose) |
| Auth | JWT (JSON Web Token), bcryptjs |
| File Upload | Multer |
| Dev Tools | Vue CLI 5, Babel, ESLint, Nodemon |

---

## โครงสร้างโปรเจค

```
stock-finalproject/
├── app/
│   ├── admin/          # Vue.js Frontend
│   │   ├── src/
│   │   │   ├── components/     # Layout, Dashboard, Login
│   │   │   ├── views/          # หน้าต่างๆ แยกตามหมวด
│   │   │   │   ├── Employee/
│   │   │   │   ├── Ecommerce/Products/
│   │   │   │   ├── Stock/
│   │   │   │   ├── Request/
│   │   │   │   └── Settings/
│   │   │   ├── services/       # api.js (Axios instance)
│   │   │   └── router.js
│   │   ├── .env.development
│   │   └── .env.production
│   └── api/            # Express.js Backend
│       ├── src/
│       │   ├── controllers/
│       │   ├── models/
│       │   ├── routes/
│       │   ├── middleware/
│       │   └── index.js
│       ├── uploads/            # รูปภาพที่ upload
│       ├── .env.development
│       └── .env.production
└── README.md
```

---

## ฟีเจอร์หลัก

- **Authentication** — เข้าสู่ระบบด้วย username/password พร้อม role-based access
- **Dashboard** — กราฟยอดขาย สินค้าขายดี และสรุปข้อมูลภาพรวม
- **จัดการพนักงาน** — เพิ่ม แก้ไข ดูข้อมูลพนักงาน แผนก และตำแหน่ง
- **จัดการอะไหล่** — เพิ่ม แก้ไข จัดการหมวดหมู่และยี่ห้อสินค้า
- **คลังอะไหล่** — ภาพรวม รับเข้า เบิกออก ปรับดุล และประวัติการเคลื่อนไหว
- **คำร้องขอ** — ยื่นคำร้องขอเบิกอะไหล่และติดตามสถานะ
- **โปรไฟล์** — แก้ไขข้อมูลส่วนตัวและรูปโปรไฟล์

### Role ผู้ใช้งาน

| Role | สิทธิ์ |
|------|--------|
| `admin` | เข้าถึงได้ทุกหน้า รวมถึง Dashboard และจัดการพนักงาน |
| `employee` | เข้าถึงเฉพาะหน้ารายการอะไหล่และคำร้องขอ |

---

## การติดตั้งและรันโปรเจค

### ข้อกำหนดเบื้องต้น

- Node.js >= 16
- MongoDB (local หรือ MongoDB Atlas)
- npm

---

### 1. Clone โปรเจค

```bash
git clone https://gitlab.com/Ntkman/final-project.git
cd final-project
```

---

### 2. ตั้งค่า Backend (API)

```bash
cd app/api
npm install
```

สร้างไฟล์ `.env.development` ในโฟลเดอร์ `app/api/`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/stockdb
JWT_SECRET=your_secret_key_here
```

รัน Backend:

```bash
# Development (พร้อม hot-reload)
npm run dev

# Production
npm start
```

API จะรันที่ `http://localhost:5000`

---

### 3. ตั้งค่า Frontend (Admin)

```bash
cd app/admin
npm install
```

ไฟล์ `.env.development` และ `.env.production` มีอยู่แล้วในโปรเจค:

```env
# .env.development
VUE_APP_API_URL=http://localhost:5000

# .env.production
VUE_APP_API_URL=https://final-project-hhy8.onrender.com
```

รัน Frontend:

```bash
# Development
npm run serve

# Build สำหรับ Production
npm run build

# Lint
npm run lint
```

Frontend จะรันที่ `http://localhost:8080`

---

## Environment Variables

### Frontend (`app/admin`)

| ตัวแปร | คำอธิบาย |
|--------|----------|
| `VUE_APP_API_URL` | URL ของ Backend API |

### Backend (`app/api`)

| ตัวแปร | คำอธิบาย |
|--------|----------|
| `PORT` | Port ที่ Server รัน (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key สำหรับ sign JWT token |

---

## API Endpoints หลัก

| Method | Path | คำอธิบาย |
|--------|------|----------|
| POST | `/api/auth/login` | เข้าสู่ระบบ |
| GET | `/api/employees` | ดึงรายการพนักงาน |
| GET | `/api/products` | ดึงรายการอะไหล่ |
| POST | `/api/products` | เพิ่มอะไหล่ใหม่ |
| GET | `/api/stock` | ดึงข้อมูลคลังสินค้า |
| POST | `/api/stock/in` | รับสินค้าเข้าคลัง |
| POST | `/api/stock/out` | เบิกสินค้าออกคลัง |
| GET | `/api/orders` | ดึงรายการคำร้องขอ |
| GET | `/api/dashboard` | ข้อมูล Dashboard |

---

## Deployment

- **Backend** deploy บน [Render](https://render.com) — `https://final-project-hhy8.onrender.com`
- **Frontend** build ด้วย `npm run build` แล้ว deploy ไฟล์จาก `dist/`
