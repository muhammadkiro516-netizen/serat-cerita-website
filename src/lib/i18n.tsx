import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Lang, L } from "../data/projects";

const dict = {
  nav: {
    studio: { id: "Studio", en: "Studio" },
    work: { id: "Project", en: "The work" },
    fragmen: { id: "Fragmen", en: "Fragmen" },
    process: { id: "Proses", en: "Process" },
    lab: { id: "Rakit", en: "Build" },
    faq: { id: "FAQ", en: "FAQ" },
    cta: { id: "Mulai project", en: "Start a project" },
    menu: { id: "Menu", en: "Menu" },
    close: { id: "Tutup", en: "Close" },
  },
  hero: {
    kicker: { id: "Garment production studio di Jakarta", en: "Garment production studio. Jakarta-made." },
    l1: { id: "Your idea.", en: "Your idea." },
    l2: { id: "Our production.", en: "Our production." },
    sub: {
      id: "Kami memproduksi jaket, kemeja, kaos, dan celana custom untuk sekolah, komunitas, event, dan brand lokal. Tanpa minimum order, mulai dari 1 pcs.",
      en: "Custom jackets, shirts, tees and pants for schools, crews, events and local brands. No MOQ, no drama. Start with literally one piece.",
    },
    primary: { id: "Susun brief project", en: "Spill your brief" },
    secondary: { id: "Lihat project kami", en: "Peep the work" },
    drag: { id: "Gerakkan kursor di atas kain", en: "Go on, mess with the fabric" },
    scroll: { id: "Gulir", en: "Scroll down" },
  },
  marquee: [
    { id: "Jaket", en: "Jackets" },
    { id: "Kemeja", en: "Work shirts" },
    { id: "Kaos", en: "Tees" },
    { id: "Celana", en: "Pants" },
    { id: "Rompi", en: "Vests" },
    { id: "Seragam jurusan", en: "Department fits" },
    { id: "Merch komunitas", en: "Crew merch" },
  ],
  manifesto: {
    script: { id: "Serat Cerita", en: "Serat Cerita" },
    tag: { id: "is evolving", en: "is evolving" },
    body: {
      id: "Awalnya kami brand fashion yang bikin baju untuk diri sendiri. Sekarang studio kami terbuka untuk idemu: dari sketsa di buku tulis sampai seratus jaket yang siap dibagikan ke satu angkatan.",
      en: "We started out making clothes for ourselves. Now the studio is open for your ideas: from a sketch in the back of your notebook to a hundred jackets for the whole batch. Same obsession with details, bigger table.",
    },
    facts: [
      { k: { id: "1 pcs", en: "1 pc" }, v: { id: "Minimum order. Satu sampel pun kami kerjakan.", en: "Minimum order. Yes, just one. We'll still cook." } },
      { k: { id: "Desain", en: "Design" }, v: { id: "Belum punya desain? Kami bantu dari ide kasar.", en: "No design? No problem. Bring the vibe, we'll draw it out." } },
      { k: { id: "Filosofi", en: "The story" }, v: { id: "Setiap desain punya filosofi tertulis: arti warna, patch, dan tiap jahitannya.", en: "Every design ships with a written philosophy: what each colour, patch and stitch means." } },
    ],
  },
  services: {
    title: { id: "Apa yang kami buat", en: "What we make" },
    lead: {
      id: "Arahkan kursor ke tiap baris untuk melihat contoh yang sudah kami produksi.",
      en: "Hover a row and see what has already come off our machines.",
    },
    items: [
      { name: { id: "Jaket", en: "Jackets" }, note: { id: "Denim, work jacket, coach, varsity", en: "Denim, work jacket, coach, varsity" } },
      { name: { id: "Kemeja", en: "Shirts" }, note: { id: "Kemeja kerja, PDH, kemeja jurusan", en: "Work shirts, uniforms, department shirts" } },
      { name: { id: "Kaos", en: "T-shirts" }, note: { id: "Lengan pendek, lengan panjang, oversize", en: "Short sleeve, long sleeve, oversized fits" } },
      { name: { id: "Celana", en: "Pants" }, note: { id: "Cargo, chino, celana kerja", en: "Cargos, chinos, work pants" } },
      { name: { id: "Rompi & lainnya", en: "Vests & more" }, note: { id: "Rompi, topi, tote bag, sesuai kebutuhan", en: "Vests, caps, totes. You name it, we make it." } },
    ],
    forTitle: { id: "Biasanya kami bekerja dengan", en: "Who we cook for" },
    for: [
      { id: "Sekolah & jurusan", en: "Schools & departments" },
      { id: "Komunitas", en: "Crews & communities" },
      { id: "Event", en: "Events" },
      { id: "Brand lokal", en: "Local brands" },
      { id: "Proyek kreatif", en: "Creative projects" },
    ],
    noImage: { id: "Kirim referensimu, kami buatkan polanya", en: "Send a ref. We'll make the pattern happen." },
  },
  work: {
    title: { id: "Project yang sudah jadi", en: "Fits we've shipped" },
    lead: {
      id: "Setiap project punya cerita sendiri. Buka untuk melihat detail jahitan, bordir, dan dokumentasinya.",
      en: "Every drop has a backstory. Tap in to see the stitching, the embroidery and the day it hit the streets.",
    },
    all: { id: "Semua", en: "All" },
    jaket: { id: "Jaket", en: "Jackets" },
    kemeja: { id: "Kemeja", en: "Shirts" },
    kaos: { id: "Kaos", en: "Tees" },
    open: { id: "Buka", en: "Open" },
    project: { id: "Project", en: "Project" },
    studio: { id: "Studio", en: "Studio" },
    hint: { id: "Gulir untuk menggeser", en: "Keep scrolling" },
  },
  modal: {
    close: { id: "Tutup", en: "Close" },
    client: { id: "Klien", en: "Client" },
    category: { id: "Kategori", en: "Category" },
    status: { id: "Status", en: "Status" },
    details: { id: "Detail produksi", en: "Production details" },
    front: { id: "Depan", en: "Front" },
    back: { id: "Belakang", en: "Back" },
    gallery: { id: "Dokumentasi & detail", en: "Photos & details" },
    prev: { id: "Project sebelumnya", en: "Previous project" },
    next: { id: "Project berikutnya", en: "Next project" },
    similar: { id: "Buat yang seperti ini", en: "I want one like this" },
    flipHint: { id: "Klik gambar untuk membalik", en: "Tap the garment to flip it" },
  },
  fragmen: {
    script: { id: "Banyak", en: "Most people" },
    title: { id: "yang tidak tahu", en: "don't know this" },
    lead: {
      id: "Ribuan kain sisa produksi masih layak pakai, tapi tetap dianggap limbah. Fragmen Series adalah cara kami memberinya cerita kedua.",
      en: "Thousands of leftover production fabrics are still good to go, yet they get labelled waste. Fragmen Series is how we give them a second plot twist.",
    },
    pillars: [
      { t: { id: "Bukan produksi massal", en: "Not mass-made" }, d: { id: "Setiap produk punya pola yang berbeda. One of one.", en: "Every piece gets its own pattern. One of one, zero repeats." } },
      { t: { id: "Bukan sekadar fashion", en: "Not just fashion" }, d: { id: "Ada cerita, makna, dan asal bahan di setiap potongan.", en: "Every cut carries a story, a meaning and where the fabric came from." } },
      { t: { id: "Bukan sekadar beli", en: "Not just a purchase" }, d: { id: "Kamu bisa ikut menentukan desain lewat co-creation.", en: "Co-create it. You get a say in the design." } },
    ],
    flip: { id: "Lihat belakang", en: "See the back" },
    flipFront: { id: "Lihat depan", en: "See the front" },
    look: { id: "Lookbook, Blok M. Geser untuk melihat.", en: "Lookbook, shot around Blok M. Drag to scroll." },
    ask: { id: "Tanya Fragmen Series", en: "Slide in about Fragmen" },
  },
  process: {
    title: { id: "Dari ide sampai di tanganmu", en: "Idea to fit check" },
    lead: { id: "Enam langkah yang kami jalani di setiap project, besar atau kecil.", en: "Six steps. Same energy whether it's one piece or the whole batch." },
    steps: [
      { t: { id: "Ngobrol & brief", en: "Spill the brief" }, d: { id: "Ceritakan kebutuhanmu: jenis produk, jumlah, tenggat, dan referensi. Brief di halaman ini bisa jadi awal.", en: "Tell us the what, how many, when, plus your refs. The brief builder on this page is a solid start." } },
      { t: { id: "Desain & mockup", en: "Design & mockup" }, d: { id: "Kami ubah ide jadi mockup depan dan belakang plus filosofi tertulisnya, lalu revisi bersama sampai pas.", en: "We turn the vibe into front and back mockups plus the written story behind them, then tweak it together till it hits." } },
      { t: { id: "Pilih bahan", en: "Pick the fabric" }, d: { id: "Denim, drill, katun, corduroy, atau kain sisa produksi. Kami bantu pilih sesuai fungsi.", en: "Denim, drill, cotton, corduroy or leftover stock. We match it to how you'll actually wear it." } },
      { t: { id: "Sampel", en: "Sample first" }, d: { id: "Satu potong dibuat dulu untuk dicek ukuran, warna, dan detailnya.", en: "One piece drops first so you can check the fit, colour and details IRL." } },
      { t: { id: "Produksi", en: "Full production" }, d: { id: "Setelah sampel disetujui, penjahit mitra kami memproduksi sesuai spesifikasi, dan kami kawal kualitasnya.", en: "Sample approved? Our partner workshop goes full send on the specs while we keep an eye on every detail." } },
      { t: { id: "QC & kirim", en: "QC & ship" }, d: { id: "Setiap potong dicek sebelum dikemas dan dikirim ke tempatmu.", en: "Every piece gets checked before it's bagged and on its way to you." } },
    ],
  },
  lab: {
    title: { id: "Rakit jaketmu", en: "Build your jacket" },
    lead: {
      id: "Pilih warna tiap panel dan tulis bordir punggung. Hasilnya bisa langsung masuk ke brief.",
      en: "Mix the panels, drop your back text, then slide it straight into your brief.",
    },
    body: { id: "Badan", en: "Body" },
    sleeves: { id: "Lengan", en: "Sleeves" },
    collar: { id: "Kerah", en: "Collar" },
    thread: { id: "Benang bordir", en: "Embroidery thread" },
    text: { id: "Tulisan punggung", en: "Back text" },
    textPh: { id: "mis. WELDING", en: "e.g. WELDING" },
    style: { id: "Gaya huruf", en: "Lettering" },
    block: { id: "Blok", en: "Block" },
    script: { id: "Script", en: "Script" },
    front: { id: "Depan", en: "Front" },
    back: { id: "Belakang", en: "Back" },
    use: { id: "Pakai di brief", en: "Send to brief" },
    used: { id: "Desain jaket dimasukkan ke brief", en: "Jacket locked into your brief" },
    random: { id: "Acak warna", en: "Shuffle" },
  },
  brief: {
    title: { id: "Susun brief project", en: "Spill the brief" },
    lead: {
      id: "Lima langkah singkat. Brief tersimpan otomatis di perangkatmu, dan bisa dikirim lewat WhatsApp atau email.",
      en: "Five quick steps. Auto-saved on this device, sent our way via WhatsApp or email.",
    },
    steps: [
      { id: "Produk", en: "Product" },
      { id: "Jumlah", en: "Quantity" },
      { id: "Detail", en: "Details" },
      { id: "Kontak", en: "Contact" },
      { id: "Kirim", en: "Send" },
    ],
    q1: { id: "Apa yang mau dibuat?", en: "What are we cooking?" },
    q1h: { id: "Boleh pilih lebih dari satu.", en: "Pick as many as you want." },
    purpose: { id: "Untuk siapa?", en: "Who's it for?" },
    q2: { id: "Berapa banyak?", en: "How many pieces?" },
    q2h: { id: "Tanpa minimum order. Angka kira-kira juga tidak apa-apa.", en: "No MOQ. A rough number totally works." },
    pcs: { id: "pcs", en: "pcs" },
    deadline: { id: "Kapan harus jadi?", en: "When do you need it?" },
    deadlineH: { id: "Kosongkan kalau belum pasti.", en: "Not sure yet? Leave it blank." },
    q3: { id: "Detail produksi", en: "The details" },
    deco: { id: "Teknik dekorasi", en: "Decoration" },
    fabric: { id: "Bahan", en: "Fabric" },
    design: { id: "Status desain", en: "Design status" },
    notes: { id: "Catatan atau referensi", en: "Notes or references" },
    notesPh: { id: "Warna, ukuran, link referensi, atau cerita di balik project ini.", en: "Colours, sizes, ref links, or the story behind it all." },
    labAttached: { id: "Desain dari Rakit jaketmu", en: "Design from Build your jacket" },
    remove: { id: "Hapus", en: "Remove" },
    q4: { id: "Siapa yang bisa kami hubungi?", en: "Who do we hit up?" },
    name: { id: "Nama", en: "Name" },
    org: { id: "Sekolah / komunitas / brand", en: "School / community / brand" },
    orgPh: { id: "mis. SMKN 4 Jakarta", en: "e.g. Riverside Climbing Club" },
    phone: { id: "Nomor WhatsApp", en: "WhatsApp number" },
    optional: { id: "opsional", en: "optional" },
    q5: { id: "Brief kamu siap", en: "Your brief is locked in" },
    q5h: { id: "Cek sekali lagi, lalu pilih cara kirim.", en: "One last look, then send it our way." },
    sendWa: { id: "Kirim lewat WhatsApp", en: "Send via WhatsApp" },
    sendMail: { id: "Kirim lewat email", en: "Send via email" },
    copy: { id: "Salin brief", en: "Copy brief" },
    copied: { id: "Brief disalin", en: "Brief copied" },
    download: { id: "Unduh .txt", en: "Download .txt" },
    reset: { id: "Mulai ulang", en: "Start over" },
    resetDone: { id: "Brief dikosongkan", en: "Brief cleared" },
    back: { id: "Kembali", en: "Back" },
    next: { id: "Lanjut", en: "Continue" },
    review: { id: "Lihat ringkasan", en: "Review brief" },
    saved: { id: "Tersimpan di perangkat ini", en: "Saved on this device" },
    errProduct: { id: "Pilih minimal satu produk untuk lanjut.", en: "Pick at least one product to keep going." },
    errQty: { id: "Isi jumlah minimal 1 pcs.", en: "Quantity's gotta be at least 1." },
    errName: { id: "Isi nama supaya kami tahu harus menyapa siapa.", en: "Drop your name so we know who we're talking to." },
    errPhone: { id: "Nomor WhatsApp terlihat belum lengkap. Contoh: 0812 3456 7890.", en: "That number looks incomplete. Try something like +62 812 3456 7890." },
    sentWa: { id: "WhatsApp dibuka di tab baru", en: "WhatsApp opened in a new tab" },
    sentMail: { id: "Aplikasi email dibuka", en: "Email app opened" },
    downloaded: { id: "Brief diunduh", en: "Brief downloaded" },
    id: { id: "Nomor brief", en: "Brief number" },
    msgHello: { id: "Halo Serat Cerita, saya mau mulai project.", en: "Hey Serat Cerita! I've got a project in mind." },
    msgEnd: { id: "Terima kasih!", en: "Let's make it happen!" },
    notSet: { id: "Belum ditentukan", en: "Not decided yet" },
  },
  faq: {
    title: { id: "Yang sering ditanyakan", en: "Real questions, real answers" },
    items: [
      { q: { id: "Berapa minimum order-nya?", en: "What's the minimum order?" }, a: { id: "Tidak ada minimum order. Kamu bisa mulai dari 1 pcs, misalnya untuk sampel atau hadiah personal.", en: "Zero minimum. Start with a single piece, whether it's a sample, a gift or just because." } },
      { q: { id: "Saya belum punya desain. Bisa dibantu?", en: "No design yet. Can you help?" }, a: { id: "Bisa. Kirim ide kasar, foto referensi, atau logo. Tim kami membuat mockup depan dan belakang untuk direvisi bersama.", en: "Bet. Send a rough idea, ref photos or a logo and we'll mock up the front and back for you to revise." } },
      { q: { id: "Produk apa saja yang bisa dibuat?", en: "What can you make?" }, a: { id: "Jaket, kemeja, kaos, celana, rompi, dan produk garmen lain. Dekorasinya bisa bordir, sablon, patch, atau kombinasi.", en: "Jackets, shirts, tees, pants, vests and more, finished with embroidery, screen print, patches or a mix of everything." } },
      { q: { id: "Berapa lama pengerjaannya?", en: "How long does it take?" }, a: { id: "Tergantung jumlah, bahan, dan tingkat detail. Isi tenggat di brief, dan kami akan jujur soal jadwal yang realistis sebelum mulai.", en: "Depends on quantity, fabric and detail. Drop your deadline in the brief and we'll keep it real about the timeline before we start." } },
      { q: { id: "Bagaimana cara tahu harganya?", en: "How much will it cost?" }, a: { id: "Harga dihitung per project dari bahan, teknik, dan jumlah. Kirim brief lewat WhatsApp atau email, lalu kami kirimkan penawaran.", en: "Every project is priced on its own: fabric, technique and quantity. Send the brief and we'll come back with a quote." } },
      { q: { id: "Apa itu Fragmen Series?", en: "What's Fragmen Series?" }, a: { id: "Lini Serat Cerita yang memakai kain sisa produksi dan deadstock. Setiap potong punya pola berbeda, jadi tidak ada dua yang sama.", en: "Our line made from leftover production fabric and deadstock. Each piece gets its own pattern, so no two are twins." } },
    ],
  },
  contact: {
    script: { id: "Punya project?", en: "Got a project in mind?" },
    title: { id: "Ayo kita|buat.", en: "Let's|make it." },
    lead: { id: "Kirim pesan, ceritakan idenya. Kami balas secepat mungkin.", en: "Slide into our DMs and tell us the idea. We reply fast." },
    wa: { id: "Chat WhatsApp", en: "Hit us on WhatsApp" },
    copyEmail: { id: "Salin email", en: "Copy email" },
    emailCopied: { id: "Email disalin", en: "Email copied" },
    ig: { id: "Instagram", en: "Instagram" },
    local: { id: "Waktu Jakarta sekarang", en: "Jakarta time rn" },
    top: { id: "Kembali ke atas", en: "Back to top" },
    rights: { id: "Garment production studio, Jakarta.", en: "Garment production studio. Made in Jakarta." },
  },
  common: {
    waFloat: { id: "Chat WhatsApp Serat Cerita", en: "Chat with Serat Cerita on WhatsApp" },
    skip: { id: "Lewati ke konten", en: "Skip to content" },
    loading: { id: "Menyiapkan kain", en: "Threading the needle" },
  },
} as const;

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (v: L) => string };
const I18n = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (v) => v.en });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const s = localStorage.getItem("sc-lang");
      if (s === "id" || s === "en") return s;
    } catch {}
    return "en";
  });
  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem("sc-lang", lang); } catch {}
  }, [lang]);
  return <I18n.Provider value={{ lang, setLang, t: (v) => v[lang] }}>{children}</I18n.Provider>;
}

export const useI18n = () => useContext(I18n);
export { dict };
