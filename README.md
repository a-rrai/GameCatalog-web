# Vixel Game Catalog

Aplikasi web manajemen katalog dan *backlog* game pribadi berbasis **NestJS**, **PostgreSQL (Prisma ORM)**, dan **React (Vite)**. Proyek ini dibuat untuk memenuhi **Tugas Perkuliahan Pekan 11 — JWT Authentication & Keamanan Dasar**.

---

## Tech Stack

* **Backend:** NestJS, TypeScript, Prisma ORM, PostgreSQL
* **Authentication & Security:** `@nestjs/jwt`, `bcrypt`, `helmet`, `@nestjs/throttler`, `class-validator`
* **Frontend:** React, Vite, CSS (Custom Palette)

---

## Implementasi JWT Auth & Keamanan Dasar

1. **Password Hashing (`bcrypt`)**
   Password pengguna di-hash menggunakan `bcrypt.hash(password, 10)` sebelum disimpan ke tabel `users` di PostgreSQL, sehingga tidak pernah tersimpan dalam bentuk *plaintext*.
2. **Penerbitan & Pengiriman JWT**
   Saat login berhasil, server menerbitkan `accessToken` menggunakan `JwtService`. Di sisi frontend, token disimpan dan otomatis dilampirkan pada setiap permintaan ke endpoint privat melalui header `Authorization: Bearer <token>`.
3. **Proteksi Endpoint Privat (`JwtAuthGuard`)**
   Seluruh operasi CRUD pada `/games` dan `/auth/profile` dilindungi oleh custom `JwtAuthGuard`. Request tanpa token atau dengan token tidak valid/kedaluwarsa akan ditolak dengan status **HTTP 401 Unauthorized**.
4. **Keamanan Dasar Tambahan**
   * **HTTP Security Headers (`Helmet`):** Mengaktifkan `app.use(helmet())` untuk menyuntikkan header keamanan standar seperti `X-Content-Type-Options`, `X-Frame-Options`, dan `Content-Security-Policy`.
   * **Rate Limiting (`ThrottlerGuard`):** Membatasi endpoint `POST /auth/login` maksimal **5 kali percobaan per 60 detik** untuk mencegah serangan *brute-force* (menghasilkan **HTTP 429 Too Many Requests** jika melebihi batas).
   * **Input Validation (`ValidationPipe`):** Menggunakan `whitelist: true` dan `forbidNonWhitelisted: true` untuk menolak properti ilegal pada payload request.
5. **Mitigasi Ancaman Keamanan Web**
   * **SQL Injection:** Seluruh query database ditangani melalui Prisma ORM yang menerapkan *parameterized queries* (*prepared statements*) secara bawaan, sehingga input pengguna tidak pernah dieksekusi sebagai perintah SQL mentah.
   * **Cross-Site Scripting (XSS):** Frontend React melakukan *HTML escaping* otomatis pada seluruh data yang dirender melalui JSX tanpa menggunakan `dangerouslySetInnerHTML`, didukung kebijakan `Content-Security-Policy` dari Helmet.

---

## Struktur Proyek

```text
├── backend/                # REST API NestJS + Prisma + PostgreSQL
│   ├── prisma/             # Skema database & migrasi
│   └── src/
│       ├── auth/           # Register, Login, JWT Guard, Rate Limiter
│       ├── games/          # CRUD resource game terproteksi JWT
│       └── prisma/         # Koneksi PrismaService
└── frontend/               # Antarmuka React + Vite
    └── src/
        ├── api/            # HTTP client dengan auto-attach Bearer token
        └── App.jsx         # Halaman Auth & Dashboard CRUD