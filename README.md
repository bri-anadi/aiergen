# AIergen.id - Pemindai Alergen Makanan

AIergen.id adalah aplikasi web berbasis AI yang membantu pengguna mengidentifikasi alergen dalam produk makanan dengan memindai label kemasan menggunakan teknologi vision AI.

## Fitur Utama

### 1. Pemindaian Label Makanan
- Upload foto label produk makanan
- Analisis otomatis menggunakan Google Gemini Vision AI
- Deteksi alergen dalam bahan-bahan produk
- Identifikasi risiko untuk pengguna dengan alergi tertentu

### 2. Profil Alergi Personalisasi
- Onboarding pertama kali untuk mengatur profil alergi
- Pilih alergi yang Anda miliki (Kacang, Susu, Telur, dll.)
- Tentukan tingkat keparahan (Ringan, Sedang, Berat)
- Edit profil alergi kapan saja

### 3. Hasil Analisis Komprehensif
- **Informasi Produk**: Nama produk dan ringkasan
- **Status Keamanan Personal**: AMAN, PERHATIAN, atau BERBAHAYA
- **Daftar Alergen**: Dengan tingkat keparahan (High, Medium, Low)
- **Daftar Bahan**: Kategorisasi bahan dengan risiko alergen
- **Peringatan Personal**: Khusus untuk alergi yang Anda miliki
- **Rekomendasi**: Saran untuk pengguna dengan alergi spesifik

### 4. Artikel Kesehatan & Nutrisi
- Artikel edukatif tentang alergi makanan
- Tips membaca label makanan
- Informasi nutrisi dan kesehatan
- Sistem relasi antar artikel
- Rendering markdown untuk konten yang kaya

## Teknologi

### Frontend
- **Next.js 16** - React framework dengan App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS v4** - Styling dengan utility-first CSS
- **IntentUI** - Component library untuk UI konsisten
- **React Markdown** - Rendering artikel markdown
- **Gray Matter** - Parsing frontmatter dari markdown

### Backend & AI
- **Google Gemini 2.0 Flash** - Vision AI untuk analisis gambar
- **Next.js API Routes** - Serverless API endpoints
- **Node.js fs** - File system untuk membaca artikel markdown

### Storage
- **LocalStorage** - Penyimpanan profil alergi pengguna
- **File-based Articles** - Artikel dalam format markdown

## Struktur Proyek

```
aiergen/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── analyze/          # Endpoint analisis gambar
│   │   │   └── articles/         # Endpoint fetch artikel
│   │   ├── articles/
│   │   │   └── [slug]/          # Detail artikel dinamis
│   │   ├── globals.css          # Global styles & Tailwind plugins
│   │   ├── layout.tsx           # Root layout
│   │   └── page.tsx             # Homepage
│   ├── components/
│   │   ├── ui/                  # UI primitives (Button, Card, dll)
│   │   ├── allergen-results.tsx # Komponen hasil analisis
│   │   ├── allergy-settings-modal.tsx # Modal pengaturan alergi
│   │   ├── article-card.tsx     # Card preview artikel
│   │   ├── article-grid.tsx     # Grid artikel
│   │   └── image-upload.tsx     # Upload & preview gambar
│   ├── data/
│   │   └── articles/            # Artikel markdown dengan frontmatter
│   └── lib/
│       ├── markdown.ts          # Helper untuk parsing markdown
│       └── primitive.ts         # UI primitives config
├── .env.example                 # Template environment variables
├── package.json
└── README.md
```

## Instalasi & Setup

### Prerequisites
- Node.js 18+ atau Bun
- pnpm (recommended) atau npm
- Google Gemini API Key

### Langkah Instalasi

1. **Clone repository**
```bash
git clone <repository-url>
cd aiergen
```

2. **Install dependencies**
```bash
pnpm install
# atau
npm install
```

3. **Setup Environment Variables**
```bash
cp .env.example .env
```

Edit `.env` dan tambahkan Gemini API key Anda:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Dapatkan API key dari: https://aistudio.google.com/apikey

4. **Jalankan development server**
```bash
pnpm dev
# atau
npm run dev
```

5. **Buka aplikasi**
```
http://localhost:3000
```

## Cara Menggunakan

### 1. Setup Profil Alergi (Pertama Kali)
- Saat pertama kali membuka aplikasi, modal onboarding akan muncul
- Pilih alergi yang Anda miliki dari daftar
- Tentukan tingkat keparahan untuk setiap alergi
- Klik "Simpan" untuk menyimpan profil

### 2. Memindai Produk Makanan
- Upload foto label produk dengan cara:
  - Drag & drop gambar ke area upload
  - Klik untuk memilih file dari perangkat
  - Paste gambar dari clipboard
- Klik tombol "Analisis Gambar"
- Tunggu beberapa detik untuk hasil analisis
- Lihat hasil lengkap dengan status keamanan personal

### 3. Membaca Artikel
- Scroll ke bawah pada homepage untuk melihat artikel
- Klik card artikel untuk membaca lengkap
- Lihat artikel terkait di bagian bawah
- Navigasi kembali ke homepage atau lihat artikel lainnya

### 4. Mengelola Profil Alergi
- Klik tombol "Ubah" di bagian "Alergi Anda"
- Tambah/hapus alergi atau ubah tingkat keparahan
- Simpan perubahan

## Kustomisasi

### Menambah Artikel Baru

1. Buat file markdown baru di `src/data/articles/`
2. Tambahkan frontmatter di awal file:

```markdown
---
title: "Judul Artikel"
slug: "slug-artikel"
category: "Alergi" # atau "Nutrisi", "Tips", "Makanan"
excerpt: "Ringkasan singkat artikel"
icon: "🥛"
readTime: 8
relatedSlugs: ["slug-artikel-terkait-1", "slug-artikel-terkait-2"]
---

# Konten Artikel

Tulis konten artikel di sini menggunakan markdown...
```

3. Artikel akan otomatis muncul di homepage dan halaman `/articles`

### Menambah Kategori Alergi

Edit file `src/components/allergy-settings-modal.tsx`:

```typescript
const COMMON_ALLERGIES = [
  // Tambahkan alergi baru di sini
  { id: "nama-alergi", name: "Nama Alergi", icon: "🔴" },
  // ...
]
```

### Mengubah Styling

- Global styles: `src/app/globals.css`
- Tailwind plugins sudah dikonfigurasi untuk typography
- Komponen menggunakan IntentUI untuk konsistensi

## Keamanan & Privacy

- **Data Lokal**: Profil alergi disimpan di browser pengguna (localStorage)
- **Tidak Ada Database**: Tidak ada data pengguna yang dikirim ke server
- **API Key**: Gemini API key disimpan di environment variables (server-side)
- **HTTPS**: Gunakan HTTPS untuk production

## Testing

```bash
# Jalankan linter
pnpm lint

# Build untuk production
pnpm build

# Preview production build
pnpm start
```

## Deployment

### Vercel (Recommended)
1. Push code ke GitHub
2. Import project di Vercel
3. Tambahkan environment variable `GEMINI_API_KEY`
4. Deploy

### Manual Deployment
```bash
# Build production
pnpm build

# Output ada di .next/
# Deploy folder tersebut ke hosting pilihan Anda
```

## Kontribusi

Kontribusi sangat diterima! Silakan:
1. Fork repository
2. Buat branch fitur (`git checkout -b fitur/AmazingFeature`)
3. Commit perubahan (`git commit -m 'Add: Amazing Feature'`)
4. Push ke branch (`git push origin fitur/AmazingFeature`)
5. Buat Pull Request

## Lisensi

[Tentukan lisensi Anda di sini]

## Tim Pengembang

[Tambahkan informasi tim di sini]

## Acknowledgments

- Google Gemini AI untuk teknologi vision AI
- Next.js team untuk framework yang luar biasa
- IntentUI untuk component library
- Komunitas open source

## Kontak & Support

- Email: [email@example.com]
- Website: [https://aiergen.id]
- Issues: [GitHub Issues URL]

---

Dibuat dengan cinta untuk membantu orang dengan alergi makanan menjalani hidup yang lebih aman dan nyaman.
