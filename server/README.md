# AgroHelper Backend REST API Architecture (Phase 11)

AgroHelper (এগ্রোহেল্পার)-এর Phase 11-এর অধীনে সম্পূর্ণ ব্যাকএন্ড ও স্কেলেবল REST API আর্কিটেকচার বাস্তবায়িত হয়েছে। এটি Node.js, Express, TypeScript এবং ডুয়াল রিলেশনাল ডেটাবেজ ইঞ্জিনের (MySQL প্রোডাকশন এবং জিরো-কনফিগ এম্বেডেড SQLite ফলব্যাক) সমন্বয়ে একটি এন্টারপ্রাইজ গ্রেড প্ল্যাটফর্ম।

---

## ১. প্রযুক্তি ও আর্কিটেকচার ওভারভিউ

- **রানটাইম ও ফ্রেমওয়ার্ক**: Node.js v26+, Express.js 4, TypeScript 5.7
- **ডেটাবেজ লেয়ার**: ডুয়াল রিলেশনাল ইঞ্জিন (`server/src/database/connection.ts`):
  - **প্রোডাকশন মোড**: MySQL 8.x (কানেকশন পুলিং, ফরেন কি, ইনডেক্সিং ও ট্রানজ্যাকশন)
  - **ডেভেলপমেন্ট ও জিরো-কনফিগ ফলব্যাক**: Node.js নেটিভ এম্বেডেড SQLite (`node:sqlite`), কোনো বাড়তি সফটওয়্যার ইন্সটল ছাড়াই তাৎক্ষণিক রান হয়
- **নিরাপত্তা ও অথেনটিকেশন**:
  - JWT (JSON Web Tokens) বেয়ারার অথেনটিকেশন
  - Bcrypt পাসওয়ার্ড হ্যাশিং (১০ সল্ট রাউন্ড)
  - হেলমেট (Helmet) সিকিউরিটি এইচটিটিপি হেডার
  - এক্সপ্রেস রেট লিমিটিং (DDoS ও ব্রুট-ফোর্স প্রটেকশন)
  - CORS কনফিগারেশন
  - RBAC (Role-Based Access Control) — `farmer`, `expert`, `admin`
  - ভেরিফায়েড বিশেষজ্ঞ গার্ড (`requireVerifiedExpert`)
- **প্রিজার্ভেশন গ্যারান্টি**:
  - সিস্টেম অ্যাডমিন অ্যাকাউন্ট: `Azad` (পাসওয়ার্ড: `Azad123456`)
  - পূর্বের Phase 1–10-এর সমস্ত লোকালস্টোরেজ ডেটা ও ফ্রন্টএন্ড ফিচার অপরিবর্তিত ও শতভাগ সুরক্ষিত।

---

## ২. ডিরেক্টরি কাঠামো

```text
server/
├── prisma/
│   └── schema.prisma           # Prisma রিলেশনাল ডাটাবেজ স্কিমা (১৭টি মডেল)
├── data/
│   └── agrohelper.sqlite       # এম্বেডেড রিলেশনাল ডেটাবেজ ফাইল
├── src/
│   ├── config/
│   │   └── env.ts              # টাইপড এনভায়রনমেন্ট ভ্যারিয়েবল লোডার
│   ├── database/
│   │   ├── connection.ts       # ডুয়াল ডেটাবেজ কানেকশন ম্যানেজার
│   │   ├── schema.sql          # রিলেশনাল DDL টেবিল ও ইনডেক্স স্কিমা
│   │   └── seeds.ts            # প্রডাকশন সিড ডেটা (অ্যাডমিন, কৃষক, বিশেষজ্ঞ, ফসল ইত্যাদি)
│   ├── middleware/
│   │   ├── auth.ts             # JWT অথেনটিকেশন ও RBAC রোল চেকার
│   │   ├── errorHandler.ts     # গ্লোবাল এরর ও ৪MD নট ফাউন্ড হ্যান্ডলার
│   │   └── requestLogger.ts    # রেসপন্স টাইম ও মেথড পারফরম্যান্স লগার
│   ├── services/
│   │   ├── authService.ts      # ইউজার ও বিশেষজ্ঞ রেজিস্ট্রেশন, লগইন
│   │   ├── userService.ts      # কৃষক/বিশেষজ্ঞ তালিকা ও অনুমোদন
│   │   ├── problemService.ts   # কৃষি সমস্যা, বিশেষজ্ঞ অ্যাসাইন ও প্রেসক্রিপশন
│   │   ├── cropService.ts      # ফসল ক্যাটালগ ও ক্যাটাগরি
│   │   ├── contentService.ts   # কৃষি পরামর্শ ও আর্টিকেল
│   │   ├── notificationService.ts # পুশ ও ব্রডকাস্ট নোটিফিকেশন
│   │   ├── faqService.ts       # সাধারণ জিজ্ঞাসা ও ক্যাটাগরি
│   │   ├── supportService.ts   # সাপোর্ট টিকেট ও ফিডব্যাক
│   │   ├── reportService.ts    # অ্যানালিটিক্স ও সামগ্রিক রিপোর্ট
│   │   ├── settingsService.ts  # সিস্টেম সেটিংস, ব্যাকআপ এক্সপোর্ট ও রিসেট
│   │   └── auditService.ts     # সিস্টেম অডিট ট্রেইল ও রিসোর্স হেলথ
│   ├── controllers/            # ১৮টি মডিউলের রিকোয়েস্ট কন্ট্রোলার
│   ├── routes/                 # এক্সপ্রেস রাউট ডেফিনিশন ও মাউন্টিং
│   ├── utils/                  # হ্যাশ, টোকেন ও স্ট্যান্ডার্ড রেসপন্স ফরম্যাটার
│   ├── app.ts                  # এক্সপ্রেস অ্যাপ্লিকেশন কনফিগারেশন
│   └── server.ts               # সার্ভার বুটস্ট্র্যাপ স্ক্রিপ্ট
├── test/
│   └── api.test.ts             # ২৯টি টেস্ট কেস সম্বলিত স্বয়ংক্রিয় ইন্টিগ্রেশন টেস্ট স্যুট
├── .env.example                # এনভায়রনমেন্ট কনফিগারেশন স্যাম্পল
├── package.json
└── tsconfig.json
```

---

## ৩. এনভায়রনমেন্ট ভেরিয়েবল কনফিগারেশন (`.env`)

```ini
PORT=5000
NODE_ENV=development

# সিকিউরিটি
JWT_SECRET=agrohelper_secret_key_production_2026_super_secure
JWT_EXPIRES_IN=7d

# রিলেশনাল ডেটাবেজ কনফিগারেশন
USE_MYSQL=false
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=agrohelper

# ফ্রন্টএন্ড CORS
CORS_ORIGIN=http://localhost:5173,http://localhost:3000

# রেট লিমিট
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=1000
```

> **টিপস**: `USE_MYSQL=true` সেট করলে স্বয়ংক্রিয়ভাবে MySQL সার্ভারের সাথে সংযুক্ত হবে। অন্যথায় স্বয়ংক্রিয়ভাবে বিল্ট-ইন এম্বেডেড SQLite ইঞ্জিনে চলবে।

---

## ৪. এপিআই এন্ডপয়েন্ট রেফারেন্স (১৮টি মডিউল)

### ১. অথেনটিকেশন ও অ্যাকাউন্ট
- `POST /api/auth/admin/login` — আজাদ অ্যাডমিন লগইন (`Azad` / `Azad123456`)
- `POST /api/auth/login` — সাধারণ কৃষক ও বিশেষজ্ঞ লগইন (ফোন + পাসওয়ার্ড)
- `POST /api/auth/register/farmer` — নতুন কৃষকের অ্যাকাউন্ট নিবন্ধন
- `POST /api/auth/register/expert` — নতুন কৃষিবিদের আবেদন ও নিবন্ধন
- `GET /api/auth/me` — বর্তমান লগইনকৃত ইউজারের প্রোফাইল
- `POST /api/auth/logout` — সেশন লগআউট

### ২. ইউজার ও বিশেষজ্ঞ ব্যবস্থাপনা (Admin)
- `GET /api/users/farmers` — সমস্ত কৃষকের তালিকা
- `GET /api/users/experts` — সমস্ত বিশেষজ্ঞের তালিকা (পেন্ডিং/ভেরিফায়েড)
- `GET /api/users/:id` — নির্দিষ্ট ইউজারের বিস্তারিত
- `PATCH /api/users/:id/verify` — বিশেষজ্ঞ আবেদন অনুমোদন/বাতিলকরণ
- `PATCH /api/users/:id/status` — অ্যাকাউন্ট সক্রিয়/নিষ্ক্রিয়করণ
- `PUT /api/users/:id/profile` — বিশেষজ্ঞ প্রোফাইল আপডেট

### ৩. কৃষি সমস্যা, বিশেষজ্ঞ নিয়োগ ও প্রেসক্রিপশন
- `GET /api/problems` — সমস্ত কৃষি সমস্যার তালিকা (ফিল্টার ও সার্চসহ)
- `GET /api/problems/:id` — সমস্যার বিস্তারিত, টাইমলাইন ও প্রেসক্রিপশন হিস্ট্রি
- `POST /api/problems` — কৃষকের নতুন সমস্যা দাখিল
- `PATCH /api/problems/:id/assign` — অ্যাডমিন কর্তৃক ভেরিফায়েড বিশেষজ্ঞকে সমস্যা বরাদ্দ
- `PATCH /api/problems/:id/priority` — সমস্যার অগ্রাধিকার (high, medium, normal) পরিবর্তন
- `PATCH /api/problems/:id/status` — সমস্যার স্ট্যাটাস আপডেট
- `POST /api/problems/:id/resolve` — বিশেষজ্ঞ কর্তৃক ডিজিটাল প্রেসক্রিপশন প্রদান ও সমাধান

### ৪. ফসল ক্যাটালগ
- `GET /api/crops` — ফসল তালিকা
- `GET /api/crops/categories` — ফসলের ক্যাটাগরি তালিকা
- `GET /api/crops/:id` — নির্দিষ্ট ফসলের বিস্তারিত
- `POST /api/crops` — নতুন ফসল যুক্তকরণ (Admin)
- `PUT /api/crops/:id` — ফসলের তথ্য আপডেট

### ৫. কৃষি পরামর্শ ও কনটেন্ট
- `GET /api/content` — প্রকাশিত আর্টিকেলের তালিকা
- `GET /api/content/:id` — নির্দিষ্ট আর্টিকেলের বিস্তারিত
- `POST /api/content` — নতুন আর্টিকেল প্রকাশ (Admin)
- `PUT /api/content/:id` — আর্টিকেল এডিট
- `DELETE /api/content/:id` — আর্টিকেল ডিলিট

### ৬. পুশ ও ব্রডকাস্ট নোটিফিকেশন
- `GET /api/notifications` — নোটিফিকেশন তালিকা
- `POST /api/notifications/broadcast` — সকল বা নির্দিষ্ট রোলের জন্য ব্রডকাস্ট বার্তা (Admin)
- `DELETE /api/notifications/:id` — নোটিফিকেশন মুছে ফেলা

### ৭. সাধারণ জিজ্ঞাসা (FAQ)
- `GET /api/faqs` — FAQ তালিকা
- `GET /api/faqs/categories` — FAQ ক্যাটাগরি
- `POST /api/faqs` — নতুন FAQ যোগ করা
- `DELETE /api/faqs/:id` — FAQ মুছে ফেলা

### ৮. সাপোর্ট ও ফিডব্যাক
- `GET /api/support/tickets` — সাপোর্ট টিকেটের তালিকা
- `GET /api/support/tickets/:id` — টিকেটের বিবরণ ও টাইমলাইন
- `POST /api/support/tickets` — নতুন সাপোর্ট টিকেট দাখিল
- `PATCH /api/support/tickets/:id/status` — টিকেটের স্ট্যাটাস ও সমাধান নোট আপডেট
- `PATCH /api/support/tickets/:id/priority` — টিকেটের অগ্রাধিকার পরিবর্তন
- `POST /api/support/tickets/:id/notes` — অভ্যন্তরীণ পর্যবেক্ষণ নোট যোগ করা
- `GET /api/support/feedback` — ইউজার ফিডব্যাক তালিকা
- `PATCH /api/support/feedback/:id/attention` — বিশেষ নজরদারি ফ্ল্যাগ টগল

### ৯. অ্যানালিটিক্স ও রিপোর্ট
- `GET /api/reports/overview` — সমন্বিত প্ল্যাটফর্ম মেট্রিক্স
- `GET /api/reports/problems` — সমস্যা ক্যাটাগরি, ফসল ও বিভাগভিত্তিক বিশ্লেষণ
- `GET /api/reports/experts` — সেরা কার্যকারী বিশেষজ্ঞদের পারফরম্যান্স রিপোর্ট

### ১০. সিস্টেম সেটিংস ও ডেটা ব্যাকআপ
- `GET /api/settings` — সম্পূর্ণ প্ল্যাটফর্ম কনফিগারেশন
- `PATCH /api/settings/general` — সাধারণ সেটিংস আপডেট
- `PATCH /api/settings/security` — নিরাপত্তা সেটিংস আপডেট
- `PATCH /api/settings/notifications` — নোটিফিকেশন রুলস আপডেট
- `PATCH /api/settings/appearance` — থিম ও প্রদর্শন সেটিংস আপডেট
- `GET /api/settings/data/summary` — ১০টি কালেকশনের মোট রেকর্ড ও স্বাস্থ্য
- `GET /api/settings/data/export` — সম্পূর্ণ ডেটাবেজের সুরক্ষিত JSON ব্যাকআপ
- `POST /api/settings/data/reset-demo` — ডেমো ডেটা নিরাপদভাবে ক্লিন করা

### ১১. অডিট লগ ও সিস্টেম হেলথ
- `GET /api/audit/logs` — অ্যাডমিন ও সিস্টেম অ্যাক্টিভিটি হিস্ট্রি
- `GET /api/audit/health` — সার্ভার আপটাইম ও মেমোরি হেলথ
- `GET /api/health` — সার্ভিস হেলথ চেক

---

## ৫. কমান্ড ও স্ক্রিপ্টসমূহ

রুট ডিরেক্টরি থেকে সরাসরি রান করার সুবিধার্থে মূল `package.json`-এ কমান্ডগুলো যুক্ত করা আছে:

```bash
# ১. ব্যাকএন্ড ডেভেলপমেন্ট সার্ভার চালু (Hot reload সহ)
npm run server

# ২. ব্যাকএন্ড টাইপস্ক্রিপ্ট প্রোডাকশন বিল্ড
npm run server:build

# ৩. প্রোডাকশন সার্ভার চালু
npm run server:start

# ৪. স্বয়ংক্রিয় ব্যাকএন্ড ইন্টিগ্রেশন টেস্ট পরিচালনা (২৯টি টেস্ট)
npm run server:test

# ৫. ফ্রন্টএন্ড ডেভেলপমেন্ট সার্ভার চালু
npm run dev

# ৬. সম্পূর্ণ ফ্রন্টএন্ড প্রোডাকশন বিল্ড
npm run build
```

---

## ৬. ফ্রন্টএন্ড ইন্টিগ্রেশন গাইড

ফ্রন্টএন্ডে সেন্ট্রালাইজড এপিআই ক্লায়েন্ট তৈরি করা হয়েছে:
- `src/services/api/apiClient.ts`
- `src/services/api/index.ts`

ব্যবহারের উদাহরণ:
```typescript
import { authApi, problemsApi, usersApi } from './services/api';

// ১. অ্যাডমিন লগইন
const loginResult = await authApi.adminLogin('Azad', 'Azad123456');

// ২. কৃষক তালিকা আনা
const farmers = await usersApi.getFarmers();

// ৩. সমস্যা দাখিল করা
const problem = await problemsApi.createProblem({
  cropName: 'আমন ধান',
  title: 'পাতাপোড়া রোগ',
  description: 'ধানের পাতায় বাদামি দাগ...',
  category: 'রোগ ও বালাই',
  priority: 'high'
});
```
