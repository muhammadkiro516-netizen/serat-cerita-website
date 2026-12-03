import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { L, Lang } from "../data/projects";
import { CONTACT } from "../data/projects";

export type LabDesign = {
  garment?: "jacket" | "polo" | "tee" | "vest";
  sleeve?: "short" | "long";
  body: string; sleeves: string; collar: string; thread: string;
  text: string; style: "block" | "script" | "varsity";
  bodyName: string; sleevesName: string; collarName: string; threadName: string;
  technique?: "embroidery" | "screen" | "dtf";
  front?: "none" | "text" | "patch" | "center";
  frontText?: string;
  pocket?: boolean;
  contrast?: boolean;
  summary?: string;
};

export type BriefData = {
  id: string;
  products: string[];
  purpose: string;
  qty: number;
  deadline: string;
  deco: string[];
  fabric: string;
  design: string;
  notes: string;
  name: string;
  org: string;
  phone: string;
  lab: LabDesign | null;
  ref: string | null;
};

export const PRODUCTS: { key: string; label: L }[] = [
  { key: "jacket", label: { id: "Jaket", en: "Jacket" } },
  { key: "shirt", label: { id: "Kemeja", en: "Shirt" } },
  { key: "polo", label: { id: "Polo", en: "Polo" } },
  { key: "tee", label: { id: "Kaos", en: "Tee" } },
  { key: "pants", label: { id: "Celana", en: "Pants" } },
  { key: "vest", label: { id: "Rompi", en: "Vest" } },
  { key: "other", label: { id: "Lainnya", en: "Something else" } },
];
export const PURPOSES: { key: string; label: L }[] = [
  { key: "school", label: { id: "Sekolah / jurusan", en: "School / department" } },
  { key: "community", label: { id: "Komunitas", en: "Crew / community" } },
  { key: "event", label: { id: "Event", en: "Event" } },
  { key: "brand", label: { id: "Brand", en: "Brand" } },
  { key: "personal", label: { id: "Personal", en: "Just for me" } },
];
export const DECOS: { key: string; label: L }[] = [
  { key: "embroidery", label: { id: "Bordir", en: "Embroidery" } },
  { key: "screen", label: { id: "Sablon", en: "Screen print" } },
  { key: "dtf", label: { id: "DTF print", en: "DTF print" } },
  { key: "patch", label: { id: "Patch / label", en: "Patch / label" } },
  { key: "hardware", label: { id: "Kancing & aksesori custom", en: "Custom buttons & hardware" } },
  { key: "unsure", label: { id: "Belum tahu", en: "Not sure yet" } },
];
export const FABRICS: { key: string; label: L }[] = [
  { key: "denim", label: { id: "Denim", en: "Denim" } },
  { key: "drill", label: { id: "Drill / twill", en: "Drill / twill" } },
  { key: "cotton", label: { id: "Katun combed", en: "Combed cotton" } },
  { key: "corduroy", label: { id: "Corduroy", en: "Corduroy" } },
  { key: "fragmen", label: { id: "Kain sisa produksi (Fragmen)", en: "Leftover fabric (Fragmen)" } },
  { key: "unsure", label: { id: "Belum tahu, bantu pilih", en: "Not sure, help me pick" } },
];
export const DESIGNS: { key: string; label: L }[] = [
  { key: "ready", label: { id: "Desain sudah siap", en: "Design's ready" } },
  { key: "rough", label: { id: "Masih ide kasar", en: "Just a rough idea" } },
  { key: "help", label: { id: "Butuh dibuatkan desain", en: "Need you to design it" } },
];

const KEY = "sc-brief-v1";

function newId() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SC-${ymd}-${r}`;
}

export const emptyBrief = (): BriefData => ({
  id: newId(), products: [], purpose: "", qty: 24, deadline: "", deco: [], fabric: "", design: "",
  notes: "", name: "", org: "", phone: "", lab: null, ref: null,
});

type Ctx = {
  data: BriefData;
  set: (patch: Partial<BriefData>) => void;
  reset: () => void;
  step: number;
  setStep: (n: number) => void;
};
const BriefCtx = createContext<Ctx | null>(null);

export function BriefProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<BriefData>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return { ...emptyBrief(), ...JSON.parse(raw) };
    } catch {}
    return emptyBrief();
  });
  const [step, setStep] = useState(0);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
  }, [data]);
  const value = useMemo<Ctx>(() => ({
    data,
    set: (patch) => setData((d) => ({ ...d, ...patch })),
    reset: () => { setData(emptyBrief()); setStep(0); },
    step, setStep,
  }), [data, step]);
  return <BriefCtx.Provider value={value}>{children}</BriefCtx.Provider>;
}

export const useBrief = () => {
  const c = useContext(BriefCtx);
  if (!c) throw new Error("useBrief outside provider");
  return c;
};

const pick = (list: { key: string; label: L }[], keys: string[], lang: Lang) =>
  keys.map((k) => list.find((o) => o.key === k)?.label[lang]).filter(Boolean).join(", ");

export function buildMessage(d: BriefData, lang: Lang) {
  const T = (id: string, en: string) => (lang === "id" ? id : en);
  const none = T("Belum ditentukan", "TBD");
  const lines: (string | null)[] = [
    T("Halo Serat Cerita, saya mau mulai project.", "Hey Serat Cerita! I've got a project in mind."),
    "",
    `${T("Nomor brief", "Brief no.")}: ${d.id}`,
    `${T("Nama", "Name")}: ${d.name || none}`,
    d.org ? `${T("Instansi", "From")}: ${d.org}` : null,
    d.phone ? `WhatsApp: ${d.phone}` : null,
    "",
    `${T("Produk", "Product")}: ${pick(PRODUCTS, d.products, lang) || none}`,
    `${T("Untuk", "For")}: ${pick(PURPOSES, d.purpose ? [d.purpose] : [], lang) || none}`,
    `${T("Jumlah", "Quantity")}: ${d.qty} pcs`,
    `${T("Tenggat", "Deadline")}: ${d.deadline ? formatDate(d.deadline, lang) : none}`,
    `${T("Dekorasi", "Decoration")}: ${pick(DECOS, d.deco, lang) || none}`,
    `${T("Bahan", "Fabric")}: ${pick(FABRICS, d.fabric ? [d.fabric] : [], lang) || none}`,
    `${T("Desain", "Design")}: ${pick(DESIGNS, d.design ? [d.design] : [], lang) || none}`,
    d.ref ? `${T("Referensi", "Reference")}: ${d.ref}` : null,
    d.lab
      ? `${T("Rakitan desain", "Fit build")}: ${d.lab.summary ?? `${T("badan", "body")} ${d.lab.bodyName}, ${T("lengan", "sleeves")} ${d.lab.sleevesName}, ${T("kerah", "collar")} ${d.lab.collarName}, ${T("warna dekorasi", "decoration")} ${d.lab.threadName}${d.lab.text ? `, ${T("tulisan punggung", "back text")} "${d.lab.text}" (${d.lab.style})` : ""}`}`
      : null,
    d.notes ? `\n${T("Catatan", "Notes")}:\n${d.notes}` : null,
    "",
    T("Terima kasih!", "Let's make it happen!"),
  ];
  return (lines.filter((l) => l !== null) as string[]).join("\n").replace(/\n{3,}/g, "\n\n");
}

export function formatDate(iso: string, lang: Lang) {
  const d = new Date(iso + "T00:00:00");
  if (isNaN(+d)) return iso;
  return d.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export const waLink = (text: string) => `https://wa.me/${CONTACT.wa}?text=${encodeURIComponent(text)}`;
export const mailLink = (subject: string, body: string) =>
  `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
