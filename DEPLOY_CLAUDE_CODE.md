# Deploy dengan Claude Code (terminal)

1. Ekstrak `serat-cerita-website.zip`, lalu buka terminal di folder `serat-cerita`.
2. Jalankan `claude`, lalu tempel prompt di bawah ini.

---

```
Ini project website Serat Cerita (Vite + React + TS) yang sudah jadi dan sudah lolos build.
Tolong deploy ke production:

1. Jalankan `npm install` lalu `npm run build` dan pastikan tidak ada error.
2. Buat repository GitHub baru bernama `serat-cerita-website` (private) dengan `gh repo create`,
   lalu push branch main (repo ini sudah git init + commit pertama).
3. Deploy ke Vercel:
   - Kalau Vercel CLI belum ada: `npm i -g vercel`, lalu `vercel login`.
   - `vercel link` (buat project baru bernama `serat-cerita`), lalu `vercel --prod`.
   - Sambungkan project Vercel ke repo GitHub tadi (`vercel git connect`) supaya setiap push auto-deploy.
4. Setelah dapat URL production, ganti `https://seratcerita.vercel.app/` di `index.html`
   (tag canonical) dengan URL asli, ubah `og:image` dan `twitter:image` jadi URL absolut
   (`<URL>/og.jpg`), commit, push, dan deploy ulang.
5. Buka URL production, cek tidak ada error di console, dan laporkan URL-nya ke saya.
Jangan ubah desain atau copy website.
```
