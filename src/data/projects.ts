export type Lang = "id" | "en";
export type L = { id: string; en: string };
export type Category = "jaket" | "kemeja" | "kaos";

export type Shot = { src: string; alt: L; kind: "mockup" | "detail" | "doc" };

export type Project = {
  slug: string;
  number: string | null; // brand's own numbering (Project 001–005)
  title: L;
  client: string;
  category: Category;
  status: L;
  tone: string; // panel color behind the garment
  cover: string;
  coverCut: boolean; // cover is a transparent cut-out
  front?: string;
  back?: string;
  summary: L;
  details: L[];
  shots: Shot[];
};

const p = (f: string) => `img/projects/${f}`;

export const projects: Project[] = [
  {
    slug: "001",
    number: "001",
    title: { id: "Jaket Denim Welding", en: "Welding Denim Jacket" },
    client: "SMKN 4 Jakarta",
    category: "jaket",
    status: { id: "Selesai", en: "Completed" },
    tone: "#E7E6E2",
    cover: p("p001-front.webp"),
    coverCut: false,
    front: p("p001-front.webp"),
    back: p("p001-back.webp"),
    summary: {
      id: "Salah satu project pertama Serat Cerita: jaket denim untuk Jurusan Teknik Pengelasan. Dibuat untuk dipakai kerja, bukan cuma untuk foto angkatan.",
      en: "One of Serat Cerita's first drops: denim jackets for the Welding Department. Built to survive sparks, not just the class photo.",
    },
    details: [
      { id: "Kancing logam untuk penutup depan", en: "Metal button front closure" },
      { id: "Bordir “WELDING” di punggung", en: "“WELDING” embroidered across the back" },
      { id: "Patch bordir logo sekolah di dada", en: "Embroidered school patch on the chest" },
      { id: "Denim tebal, jahitan kontras", en: "Heavy denim with contrast stitching" },
    ],
    shots: [
      { src: p("p001-front.webp"), alt: { id: "Jaket denim tampak depan", en: "Denim jacket, front" }, kind: "mockup" },
      { src: p("p001-back.webp"), alt: { id: "Jaket denim tampak belakang dengan bordir WELDING", en: "Denim jacket back with WELDING embroidery" }, kind: "mockup" },
      { src: p("p001-button.webp"), alt: { id: "Detail kancing logam", en: "Metal button detail" }, kind: "detail" },
      { src: p("p001-embroidery.webp"), alt: { id: "Detail bordir WELDING", en: "WELDING embroidery detail" }, kind: "detail" },
      { src: p("p001-patch.webp"), alt: { id: "Detail patch bordir sekolah", en: "School patch detail" }, kind: "detail" },
      { src: p("p001-welding.webp"), alt: { id: "Siswa mengelas memakai jaket", en: "Student welding in the jacket" }, kind: "doc" },
      { src: p("p001-team.webp"), alt: { id: "Siswa Teknik Pengelasan memakai jaket", en: "Welding students wearing the jackets" }, kind: "doc" },
      { src: p("p001-doc-group.webp"), alt: { id: "Foto bersama di depan bengkel las", en: "Group photo at the welding workshop" }, kind: "doc" },
      { src: p("p001-doc-back.webp"), alt: { id: "Bagian belakang jaket saat dipakai", en: "Jacket backs, worn" }, kind: "doc" },
    ],
  },
  {
    slug: "002",
    number: "002",
    title: { id: "Work Jacket Svastha Cikitsa", en: "Svastha Cikitsa Work Jacket" },
    client: "SMA Pusaka 1 Jakarta",
    category: "jaket",
    status: { id: "Selesai", en: "Completed" },
    tone: "#5A1F27",
    cover: p("p002-b-cut.webp"),
    coverCut: true,
    front: p("p002-a-cut.webp"),
    back: p("p002-b-cut.webp"),
    summary: {
      id: "Work jacket putih dengan kerah marun untuk satu angkatan. Setiap detail bordir dibuat agar terbaca rapi dari dekat maupun jauh.",
      en: "A crisp white work jacket with a maroon collar for the whole batch. Every stitch of embroidery reads clean, up close or from across the hall.",
    },
    details: [
      { id: "Kerah dan aksen saku marun", en: "Maroon collar and pocket accents" },
      { id: "Bordir script “Svastha Cikitsa” di dada", en: "“Svastha Cikitsa” script embroidery on the chest" },
      { id: "Bordir caduceus besar di punggung", en: "Large caduceus embroidery on the back" },
      { id: "Resleting depan penuh", en: "Full front zip" },
    ],
    shots: [
      { src: p("p002-a-cut.webp"), alt: { id: "Work jacket tampak depan", en: "Work jacket, front" }, kind: "mockup" },
      { src: p("p002-b-cut.webp"), alt: { id: "Work jacket tampak belakang", en: "Work jacket, back" }, kind: "mockup" },
      { src: p("p002-embroidery.webp"), alt: { id: "Detail bordir Svastha Cikitsa dan caduceus", en: "Svastha Cikitsa and caduceus embroidery" }, kind: "detail" },
      { src: p("p002-doc-group.webp"), alt: { id: "Satu angkatan memakai work jacket", en: "The year group in their work jackets" }, kind: "doc" },
    ],
  },
  {
    slug: "003",
    number: "003",
    title: { id: "Kaos Lengan Panjang Vembazax", en: "Vembazax Long Sleeve" },
    client: "Vembazax RM",
    category: "kaos",
    status: { id: "Design project", en: "Design project" },
    tone: "#2A2A28",
    cover: p("p003-back.webp"),
    coverCut: false,
    front: p("p003-front.webp"),
    back: p("p003-back.webp"),
    summary: {
      id: "Dari ide komunitas jadi grafis yang siap dipakai. Logo kecil di dada, artwork besar di punggung.",
      en: "A crew idea turned into a wearable graphic. Small chest hit up front, big statement on the back.",
    },
    details: [
      { id: "Kaos hitam lengan panjang", en: "Black long-sleeve tee" },
      { id: "Logo oval di dada", en: "Oval chest logo" },
      { id: "Artwork penuh di punggung", en: "Full back artwork" },
    ],
    shots: [
      { src: p("p003-front.webp"), alt: { id: "Desain tampak depan", en: "Design, front" }, kind: "mockup" },
      { src: p("p003-back.webp"), alt: { id: "Desain tampak belakang", en: "Design, back" }, kind: "mockup" },
    ],
  },
  {
    slug: "004",
    number: "004",
    title: { id: "Kaos Hari Guru Nasional", en: "National Teachers' Day Tee" },
    client: "SMPN 62 Jakarta",
    category: "kaos",
    status: { id: "Selesai", en: "Completed" },
    tone: "#0F3B2A",
    cover: p("p004-front-cut.webp"),
    coverCut: true,
    front: p("p004-front-cut.webp"),
    back: p("p004-back-cut.webp"),
    summary: {
      id: "Kaos untuk para guru di Hari Guru Nasional. Angka 62 di depan diisi tanda tangan dan pesan, dengan nilai sekolah H.E.B.A.T: Harmonis, Edukatif, Berbudaya, Adaptif, Tertata.",
      en: "Made for the teachers on National Teachers' Day. The big 62 is packed with signatures and shout-outs, sitting right above the school's H.E.B.A.T values.",
    },
    details: [
      { id: "Kaos hitam lengan panjang", en: "Black long-sleeve tee" },
      { id: "Angka 62 berisi tulisan tangan", en: "62 numerals filled with handwriting" },
      { id: "Logo sekolah di punggung", en: "School crest on the back" },
    ],
    shots: [
      { src: p("p004-slide-front.webp"), alt: { id: "Kaos tampak depan", en: "Tee, front" }, kind: "mockup" },
      { src: p("p004-slide-back.webp"), alt: { id: "Kaos tampak belakang", en: "Tee, back" }, kind: "mockup" },
      { src: p("p004-doc-1.webp"), alt: { id: "Guru memakai kaos Hari Guru", en: "Teacher wearing the tee" }, kind: "doc" },
      { src: p("p004-doc-2.webp"), alt: { id: "Guru memakai kaos Hari Guru", en: "Teacher wearing the tee" }, kind: "doc" },
      { src: p("p004-doc-3.webp"), alt: { id: "Guru memakai kaos Hari Guru", en: "Teacher wearing the tee" }, kind: "doc" },
      { src: p("p004-doc-4.webp"), alt: { id: "Penyerahan penghargaan Hari Guru", en: "Teachers' Day award ceremony" }, kind: "doc" },
    ],
  },
  {
    slug: "005",
    number: "005",
    title: { id: "Kaos Galas Pala", en: "Galas Pala Tee" },
    client: "SMAN 13 Jakarta",
    category: "kaos",
    status: { id: "Selesai", en: "Completed" },
    tone: "#2F4A3A",
    cover: p("p005-front.webp"),
    coverCut: false,
    front: p("p005-front.webp"),
    back: p("p005-back.webp"),
    summary: {
      id: "Dibuat untuk pecinta alam. Grafis jalur pendakian di punggung, dan sudah ikut sampai ke lautan pasir Bromo.",
      en: "Made for the outdoors crew. A trail graphic runs down the back, and it's already been to the Bromo sand sea.",
    },
    details: [
      { id: "Kaos hitam untuk kegiatan alam", en: "Black tee for outdoor trips" },
      { id: "Logo Galas Pala di dada", en: "Galas Pala chest logo" },
      { id: "Ilustrasi jalur pendakian di punggung", en: "Trail illustration on the back" },
    ],
    shots: [
      { src: p("p005-front.webp"), alt: { id: "Kaos tampak depan", en: "Tee, front" }, kind: "mockup" },
      { src: p("p005-back.webp"), alt: { id: "Kaos tampak belakang", en: "Tee, back" }, kind: "mockup" },
      { src: p("p005-completed.webp"), alt: { id: "Kaos dipakai di Bromo", en: "Worn at Bromo" }, kind: "doc" },
      { src: p("p005-doc-bromo.webp"), alt: { id: "Punggung kaos di kawasan Bromo", en: "Back print at Bromo" }, kind: "doc" },
      { src: p("p005-doc-team.webp"), alt: { id: "Anggota Galas Pala", en: "Galas Pala members" }, kind: "doc" },
    ],
  },
  {
    slug: "civil",
    number: null,
    title: { id: "Kemeja Kerja Civil Engineering", en: "Civil Engineering Work Shirt" },
    client: "SMK 4 Civil Engineering",
    category: "kemeja",
    status: { id: "Selesai", en: "Completed" },
    tone: "#1D3F8A",
    cover: p("civil-back-cut.webp"),
    coverCut: true,
    front: p("civil-front-cut.webp"),
    back: p("civil-back-cut.webp"),
    summary: {
      id: "Kemeja kerja biru untuk jurusan teknik sipil, dengan panel putih di bahu belakang supaya tulisan jurusan terbaca jelas di lapangan.",
      en: "A blue work shirt for the civil engineering crew, with a white back yoke so the department name stays loud on site.",
    },
    details: [
      { id: "Panel bahu belakang putih", en: "White back yoke panel" },
      { id: "Name tag di saku kiri", en: "Name tag above the left pocket" },
      { id: "Dua saku dada dengan tutup", en: "Two flap chest pockets" },
    ],
    shots: [
      { src: p("civil-front-cut.webp"), alt: { id: "Kemeja tampak depan", en: "Shirt, front" }, kind: "mockup" },
      { src: p("civil-back-cut.webp"), alt: { id: "Kemeja tampak belakang", en: "Shirt, back" }, kind: "mockup" },
      { src: p("civil-doc-front.webp"), alt: { id: "Siswa memakai kemeja, depan", en: "Student wearing the shirt, front" }, kind: "doc" },
      { src: p("civil-doc-back.webp"), alt: { id: "Siswa memakai kemeja, belakang", en: "Student wearing the shirt, back" }, kind: "doc" },
    ],
  },
  {
    slug: "navy",
    number: null,
    title: { id: "Work Jacket Navy", en: "Navy Work Jacket" },
    client: "Serat Cerita Studio",
    category: "jaket",
    status: { id: "Koleksi studio", en: "Studio piece" },
    tone: "#B58A3C",
    cover: p("navy-front-cut.webp"),
    coverCut: true,
    front: p("navy-front-cut.webp"),
    back: p("navy-back-cut.webp"),
    summary: {
      id: "Work jacket navy dengan kerah corduroy mustard. Potongan dasar yang bisa jadi titik awal project jaketmu.",
      en: "Navy work jacket, mustard corduroy collar. A clean base cut, ready to become your jacket.",
    },
    details: [
      { id: "Kerah corduroy mustard", en: "Mustard corduroy collar" },
      { id: "Resleting depan, potongan boxy", en: "Front zip, boxy cut" },
      { id: "Bisa ditambah bordir atau patch", en: "Ready for embroidery or patches" },
    ],
    shots: [
      { src: p("navy-front-cut.webp"), alt: { id: "Jaket navy tampak depan", en: "Navy jacket, front" }, kind: "mockup" },
      { src: p("navy-back-cut.webp"), alt: { id: "Jaket navy tampak belakang", en: "Navy jacket, back" }, kind: "mockup" },
    ],
  },
];

export const fragmen = {
  products: [
    { name: "Fragmen Shirt", front: "img/fragmen/fr-shirt.webp", back: "img/fragmen/fr-shirt-back.webp" },
    { name: "Fragmen Jacket", front: "img/fragmen/fr-jacket.webp", back: "img/fragmen/fr-jacket-back.webp" },
  ],
  looks: [
    "img/fragmen/fr-look2.webp",
    "img/fragmen/fr-look3.webp",
    "img/fragmen/fr-look5.webp",
    "img/fragmen/fr-look1.webp",
    "img/fragmen/fr-look4.webp",
  ],
};

export const CONTACT = {
  email: "seratceritawear@gmail.com",
  phoneDisplay: "+62 857 5056 0126",
  wa: "6285750560126",
  instagram: "seratcerita.official",
  instagramUrl: "https://www.instagram.com/seratcerita.official/",
};
