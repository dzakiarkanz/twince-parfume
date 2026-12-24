<div align="center">

# 🌿 TWINCE
### *Luxury Artisanal Fragrance — E-Commerce Platform*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-twince--parfume.vercel.app-black?style=for-the-badge&logo=vercel)](https://twince-parfume.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-6DB33F?style=for-the-badge&logo=spring-boot)](https://spring.io/projects/spring-boot)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![Status](https://img.shields.io/badge/Status-Beta%20v0.9-gold?style=for-the-badge)](https://github.com/dzakiarkanz/twince-parfume)

</div>

---

## 📌 Tentang Proyek

**TWINCE** adalah platform e-commerce parfum artisanal lokal Indonesia dengan arsitektur full-stack modern. Dibangun menggunakan **Next.js 14 App Router** di sisi frontend dan **Spring Boot + PostgreSQL** di sisi backend, platform ini menghadirkan pengalaman belanja parfum premium yang imersif — mulai dari konsultasi aroma berbasis AI, hybrid checkout multi-metode, hingga pelacakan pesanan real-time.

> Platform ini bukan sekadar toko online. Ini adalah **editorial fragrance experience** — tiap detail visual dan interaksi dirancang untuk mencerminkan identitas merek TWINCE yang mewah dan personal.

---

## 🛠️ Tech Stack

### Frontend
| Teknologi | Versi | Peran |
|---|---|---|
| **Next.js** | 14.2 | App Router, SSG, API Routes, SEO metadata |
| **React** | 18.3 | UI components, hooks, context |
| **TypeScript** | 5.5 | Type safety di seluruh codebase |
| **Tailwind CSS** | 3.4 | Styling, dark mode, glassmorphism utilities |
| **Lucide Icons** | Latest | Icon system |
| **Sharp** | 0.35 | WebP image optimization (build-time) |

### Backend
| Teknologi | Versi | Peran |
|---|---|---|
| **Spring Boot** | 3.x | REST API, bisnis logic, data persistence |
| **PostgreSQL** | 15+ | Database utama produk & pesanan |
| **Spring Data JPA** | — | ORM & repository pattern |
| **Spring Boot DevTools** | — | Hot reload development |

### Infrastruktur
| Layanan | Peran |
|---|---|
| **Vercel** | Frontend hosting & CI/CD deployment |
| **GitHub** | Source control & version management |

---

## ✨ Fitur Lengkap

### 🏠 Landing Page & Navigasi
- **Luxury Hero Section** dengan parallax motion dan ambient background WebP
- **Sticky Navbar** dengan scroll-aware state, dark mode toggle, search, dan cart badge
- **Mobile Hamburger Menu** dengan drawer animasi smooth
- **Footer** dengan tautan navigasi anchor, sosial media, dan info brand
- **Floating WhatsApp Button** untuk kontak cepat

### 🧪 AI Scent Sommelier
- Chatbot berbasis **intent keyword matching + Next.js Route Handler** (`/api/sommelier`)
- Merekomendasikan produk berdasarkan deskripsi suasana/perasaan pengguna
- Menampilkan produk rekomendasi langsung di dalam chat bubble
- Fallback cerdas ke produk signature jika tidak ada kata kunci yang cocok

### 🛍️ Katalog & Produk
- **8 produk Extrait de Parfum** dengan data lengkap: konsentrasi, profil aroma, olfactive pyramid
- **Dynamic Filter** berdasarkan tipe aroma (Woody, Floral, Citrus, dll.)
- **Quick View Modal** dengan detail singkat dan tombol "Buka Halaman Lengkap"
- **Dedicated Product Pages** (`/koleksi/[slug]`) dengan:
  - Scent Profile Level (SPL) meter visualisasi
  - Olfactive Pyramid (Top / Heart / Base notes)
  - Breadcrumb navigation + SEO metadata per halaman
  - Related products carousel
  - Static generation (`generateStaticParams`) untuk performa optimal

### 🎯 Scent Finder Quiz
- Kuis interaktif multi-step untuk mencocokkan karakter pengguna dengan varian wewangian
- Progress bar visual dan animasi transisi antar pertanyaan
- Hasil rekomendasi personal dengan quick-add ke keranjang

### 🔍 Search
- Search modal global dengan pencarian nama, tipe, dan deskripsi produk
- Highlight hasil pencarian dan navigasi ke halaman produk

### 🛒 Cart & Checkout
- **Cart Drawer** dengan state management via React Context + `localStorage` persistence
- **Hydration Guard** — badge counter selalu `0` untuk visitor baru (mencegah flash angka sisa sesi lama)
- **Hybrid Checkout** 3 metode pembayaran:
  - 💳 **QRIS Instant** — scan & bayar
  - 🏦 **BCA Virtual Account** / **Mandiri Virtual Account** — copy VA number otomatis
  - 💬 **WhatsApp Concierge** — pesan via pesan WhatsApp otomatis terformat
- Order disimpan ke `localStorage` dengan format `ORD-XXXXXX` untuk tracking

### 📦 Order Tracking
- **Order Tracking Modal** dengan timeline 4 tahap visual:
  `Pesanan Dikonfirmasi → Sedang Dikemas → Dalam Pengiriman → Terkirim`
- Lookup berdasarkan Order ID dari `localStorage`
- Nomor resi JNE otomatis (format `TW-EXP-XXXXXXXXX`)

### ⭐ Testimoni
- 4 ulasan terverifikasi dengan avatar, rating bintang, dan SPL badge aroma
- Desain kartu glassmorphism responsif

### 🌙 Dark Mode
- Toggle dark/light mode persisten berbasis `localStorage`
- Optimasi khusus untuk hero image visibility di dark mode (`brightness` + `contrast` filter)

### 📊 Dashboard Admin
- Halaman `/dashboard` dengan overview stok, status pesanan, dan ringkasan inventori
- Koneksi hybrid: data live dari Spring Boot (`localhost:8080`) atau fallback ke data statis

### 🔧 Backend API (Spring Boot)
- `GET /api/products` — list semua produk
- `POST /api/orders/checkout` — submit pesanan
- `DataSeeder` — auto-seed 8 produk ke PostgreSQL saat startup
- **Graceful offline fallback** — jika backend tidak aktif (mis. di Vercel), order tetap dicatat secara lokal dengan `LOCAL-XXXXXXXX` ID

---

## 🚦 Roadmap & Status

| Fitur / Komponen | Status | Keterangan |
|:---|:---:|:---|
| Responsive Editorial Landing Page | ✅ Selesai | Tailwind + WebP hero + dark mode |
| Katalog & Dynamic Filter | ✅ Selesai | Client-side instant filter |
| Dedicated Product Pages (`/koleksi/[slug]`) | ✅ Selesai | SSG + SEO metadata per produk |
| Cart Drawer + Hydration Guard | ✅ Selesai | Context + localStorage + counter fix |
| Hybrid Checkout (QRIS / VA / WA) | ✅ Selesai | 3 metode pembayaran + copy VA |
| Order Tracking Modal | ✅ Selesai | Timeline 4 tahap + localStorage lookup |
| AI Scent Sommelier | ✅ Selesai | `/api/sommelier` keyword-intent matcher |
| Interactive Scent Finder Quiz | ✅ Selesai | Multi-step quiz + rekomendasi personal |
| Search Modal | ✅ Selesai | Global search nama & deskripsi produk |
| Dark Mode | ✅ Selesai | Persisten + optimasi hero visibility |
| SEO (sitemap, robots, JSON-LD, OG) | ✅ Selesai | Dynamic sitemap + Open Graph meta |
| WebP Image Optimization (LCP) | ✅ Selesai | 86–91% size reduction, `<picture>` fallback |
| Admin Dashboard | ✅ Selesai | `/dashboard` — stok & pesanan overview |
| Spring Boot REST API | ✅ Selesai | Products & Orders endpoint + DataSeeder |
| Testimoni Pelanggan Terverifikasi | ✅ Selesai | 4 review + rating + SPL badge |
| Midtrans Payment Gateway | 📋 Planned | Integrasi payment gateway production |
| Auth & User Accounts | 📋 Planned | Login, register, order history |
| Email Notification | 📋 Planned | Konfirmasi pesanan otomatis via email |

---

## 📁 Arsitektur Project

```text
twince-parfume/
├── app/
│   ├── layout.tsx                    # Root layout, SEO metadata, CartProvider
│   ├── page.tsx                      # Halaman utama — semua section & modal state
│   ├── loading.tsx                   # Suspense fallback UI
│   ├── globals.css                   # Token global, glassmorphism, animasi
│   ├── sitemap.ts                    # Dynamic XML sitemap generator
│   ├── robots.ts                     # Search engine crawler policy
│   │
│   ├── api/
│   │   ├── orders/route.ts           # Proxy checkout → Spring Boot (graceful fallback)
│   │   └── sommelier/route.ts        # AI Scent Sommelier keyword intent handler
│   │
│   ├── components/
│   │   ├── HomeSection.tsx           # NavBar, Hero, Katalog, Quiz, Testimoni, Footer
│   │   ├── CartDrawer.tsx            # Cart + Hybrid Checkout (QRIS/VA/WhatsApp)
│   │   ├── OrderTrackingModal.tsx    # Timeline tracking pesanan
│   │   ├── ProductDetailModal.tsx    # Quick view modal produk
│   │   ├── AiSommelierModal.tsx      # Chat UI konsultasi aroma AI
│   │   ├── ScentFinderModal.tsx      # Kuis multi-step scent finder
│   │   ├── SearchModal.tsx           # Global search modal
│   │   └── ThemeToggle.tsx           # Dark/light mode toggle
│   │
│   ├── context/
│   │   └── CartContext.tsx           # Global cart state + localStorage hydration guard
│   │
│   ├── data/
│   │   └── products.ts               # Data 8 produk TWINCE (imageUrl .webp)
│   │
│   ├── koleksi/
│   │   └── [slug]/
│   │       ├── page.tsx              # Server component + generateStaticParams + SEO
│   │       └── ProductDetailClient.tsx # Detail produk: SPL meter, pyramid, related
│   │
│   ├── dashboard/page.tsx            # Admin dashboard stok & pesanan
│   ├── login/page.tsx                # Halaman login (placeholder)
│   ├── lib/api.ts                    # API client helper
│   ├── lib/orderStore.ts             # Order localStorage utility
│   └── types/product.ts             # TypeScript type definitions
│
├── public/
│   ├── images/
│   │   ├── hero/hero-perfume.webp    # Hero background (WebP ~119KB)
│   │   └── products/*.webp           # 8 gambar produk WebP (54–106KB each)
│   └── favicon.ico
│
├── scripts/
│   └── optimize-images.mjs          # Script konversi JPG → WebP (sharp)
│
├── src/main/java/com/twince/         # Spring Boot backend
│   ├── config/DataSeeder.java        # Auto-seed 8 produk ke PostgreSQL
│   ├── controller/                   # REST controllers (Products, Orders)
│   ├── model/                        # JPA entities
│   ├── repository/                   # Spring Data repositories
│   └── service/                      # Business logic layer
│
├── next.config.mjs                   # Next.js config (outputFileTracing off)
├── tailwind.config.ts                # Tailwind custom config
└── tsconfig.json                     # TypeScript compiler config
```

---

## ⚙️ Cara Menjalankan (Local Development)

### Prasyarat
- **Node.js** v18+ (disarankan v20+)
- **Java** 17+
- **PostgreSQL** 15+

### 1. Clone Repository

```bash
git clone https://github.com/dzakiarkanz/twince-parfume.git
cd twince-parfume
npm install
```

### 2. Environment Variables

Buat file `.env.local` di root project:

```env
# URL publik (isi dengan domain Vercel setelah deploy)
NEXT_PUBLIC_SITE_URL=https://twince-parfume.vercel.app

# Spring Boot backend (untuk development lokal)
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

### 3. Setup PostgreSQL (untuk backend Spring Boot)

```sql
CREATE DATABASE twince_db;
```

Atur koneksi di `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/twince_db
spring.datasource.username=postgres
spring.datasource.password=yourpassword
spring.jpa.hibernate.ddl-auto=update
```

### 4. Jalankan Backend (opsional — frontend tetap bisa berjalan tanpa ini)

```bash
# Dari direktori Spring Boot project
./mvnw spring-boot:run
# Backend aktif di http://localhost:8080
```

### 5. Jalankan Frontend

```bash
npm run dev
# Buka http://localhost:3000
```

---

## 🚀 Production Build

```bash
npm run build
npm run start
```

### Optimasi Gambar (WebP)

Jika menambah gambar produk baru dalam format JPG, jalankan:

```bash
node scripts/optimize-images.mjs
```

Script ini akan mengkonversi semua JPG di `public/images/` ke format WebP dengan kompresi ~87% lebih kecil.

---

## 🔧 Troubleshooting

### `ERR_CONNECTION_REFUSED` di localhost:3000
Dev server tidak aktif. Jalankan ulang:
```bash
npm run dev
```

### Build Error / Stale Cache (Windows)
```powershell
Remove-Item -Recurse -Force .next
Remove-Item -Recurse -Force node_modules\.cache
npm run build
```

### Cart Badge Menampilkan Angka > 0 untuk Visitor Baru
Ini berasal dari sisa data `localStorage` sesi development sebelumnya. Bersihkan manual via DevTools:
```js
// Browser Console
localStorage.removeItem('twince-cart')
```
> Bug ini sudah diperbaiki di kode (hydration guard) — hanya data dev lama yang perlu dibersihkan manual.

---

## 📝 Lisensi

Project ini bersifat **private / closed source**. Seluruh aset visual, nama brand, dan konten merupakan milik TWINCE.

---

<div align="center">

Dibuat dengan ☕ & 🌿 oleh **[dzakiarkanz](https://github.com/dzakiarkanz)**

*"Aroma yang tepat bukan ditemukan — ia dirasakan."*

</div>


## Password database
Set variabel environment `DB_PASSWORD` sebelum menjalankan backend.
