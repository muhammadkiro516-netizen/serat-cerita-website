# Serat Cerita — website

Company profile Serat Cerita (garment production studio, Jakarta).
Vite + React + TypeScript, GSAP + Lenis (scroll), Three.js (kain 3D di hero).

## Jalankan lokal
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/
npm run preview  # cek hasil build
```

## Deploy ke Vercel
Framework preset: **Vite** · Build command: `npm run build` · Output: `dist`
(sudah diatur di `vercel.json`). Lihat `DEPLOY_CLAUDE_CODE.md` untuk prompt siap pakai.

## Mengubah isi
| Yang diubah | File |
|---|---|
| Teks EN / ID (semua copy) | `src/lib/i18n.tsx` |
| Data project, foto, kontak (email, WA, IG) | `src/data/projects.ts` |
| Link Shopee / Tokopedia / TikTok Shop (sekarang "Soon") | `src/components/Socials.tsx` — tambahkan `href` |
| Pilihan brief (produk, bahan, dekorasi) | `src/lib/brief.tsx` |
| Warna, font, layout | `src/styles.css` (token di `:root`) |
| Foto | `public/img/projects`, `public/img/fragmen` (format .webp) |
| Domain di meta tag / OG | `index.html` (`canonical`, `og:image`) |

## Fitur
- Hero kain 3D WebGL (twill + monogram SC bordir emas) yang bereaksi ke kursor; fallback otomatis jika WebGL tidak ada
- Preloader monogram "dijahit", floating navbar (auto-hide, indikator section aktif, progress jahitan), menu mobile
- Project rail horizontal + case study modal (flip depan/belakang 3D, galeri, lightbox, deep link `#project-001`)
- Fragmen Series: lookbook drag, flip produk
- Build your fit: tech-flat jaket / polo / kaos / rompi, lengan pendek-panjang, warna per panel, tulisan punggung (blok/script/varsity + ukuran), tulisan atau patch dada, teknik bordir/sablon/DTF, saku, jahitan kontras, spec sheet otomatis → masuk ke brief
- Brief builder 5 langkah: autosave, validasi, kirim ke WhatsApp / email, salin, unduh .txt
- Chat WhatsApp dengan 6 template pesan (order, harga, desain, Fragmen, Duta, kerja sama sekolah) yang terisi otomatis dari nama, sekolah, produk, dan jumlah
- EN / ID toggle (tersimpan), FAQ, jam Jakarta live, salin email, ikon Instagram + Shopee / Tokopedia / TikTok Shop (Soon)
- Kursor custom, grain, SEO (meta, OG image, JSON-LD), manifest, reduced-motion, keyboard accessible
