import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useI18n } from "../lib/i18n";
import { CONTACT, type L } from "../data/projects";
import { lockScroll } from "../lib/scroll";
import { useToast, copyText } from "../lib/toast";
import { WaIcon } from "./Brief";

/* WhatsApp composer with ready-to-send message templates. */

export type Topic = "order" | "price" | "design" | "fragmen" | "duta" | "school";
type Vars = { name: string; org: string; product: string; qty: string };

const TOPICS: { key: Topic; label: L }[] = [
  { key: "order", label: { id: "Mau pesan", en: "Place an order" } },
  { key: "price", label: { id: "Tanya harga", en: "Ask for a price" } },
  { key: "design", label: { id: "Konsultasi desain", en: "Design consult" } },
  { key: "fragmen", label: { id: "Fragmen Series", en: "Fragmen Series" } },
  { key: "duta", label: { id: "Jadi Duta", en: "Become a Duta" } },
  { key: "school", label: { id: "Kerja sama sekolah", en: "School collab" } },
];

const PRODUCTS: L[] = [
  { id: "jaket", en: "jackets" }, { id: "kemeja", en: "shirts" }, { id: "polo", en: "polos" },
  { id: "kaos", en: "tees" }, { id: "celana", en: "pants" }, { id: "rompi", en: "vests" },
];

function template(topic: Topic, v: Vars, lang: "id" | "en") {
  const who = v.name
    ? lang === "id" ? `Saya ${v.name}${v.org ? ` dari ${v.org}` : ""}. ` : `I'm ${v.name}${v.org ? ` from ${v.org}` : ""}. `
    : v.org ? (lang === "id" ? `Saya dari ${v.org}. ` : `I'm reaching out from ${v.org}. `) : "";
  const qty = v.qty ? `${v.qty} pcs ` : "";
  const prod = v.product || (lang === "id" ? "produk custom" : "custom pieces");
  const id: Record<Topic, string> = {
    order: `Halo Serat Cerita! ${who}Saya ingin pesan ${qty}${prod}. Boleh minta info langkah pemesanan, pilihan bahan, dan estimasi waktu pengerjaannya? Terima kasih!`,
    price: `Halo Serat Cerita! ${who}Boleh tahu kisaran harga untuk ${qty}${prod}? Kalau ada pilihan bahan dan teknik (bordir/sablon/DTF), boleh dijelaskan juga. Terima kasih!`,
    design: `Halo Serat Cerita! ${who}Saya punya ide desain untuk ${prod} tapi belum jadi. Boleh dibantu konsultasi desain dan filosofinya? Terima kasih!`,
    fragmen: `Halo Serat Cerita! ${who}Saya tertarik dengan Fragmen Series. Boleh info produk yang tersedia, ukuran, dan cara pesannya? Terima kasih!`,
    duta: `Halo Serat Cerita! ${who}Saya tertarik jadi Duta Serat Cerita. Boleh info cara daftar, syarat, dan sistem komisinya? Terima kasih!`,
    school: `Halo Serat Cerita! ${who}Kami ingin berdiskusi soal kerja sama dengan sekolah/komunitas kami, misalnya jaket angkatan atau workshop. Kapan bisa dijadwalkan ngobrol? Terima kasih!`,
  };
  const en: Record<Topic, string> = {
    order: `Hey Serat Cerita! ${who}I'd like to order ${qty}${prod}. Could you walk me through the next steps, fabric options and the timeline? Thanks!`,
    price: `Hey Serat Cerita! ${who}Could I get a price range for ${qty}${prod}? Fabric and technique options (embroidery, screen print, DTF) would help too. Thanks!`,
    design: `Hey Serat Cerita! ${who}I've got a design idea for ${prod} but it's still rough. Could you help me shape the design and the story behind it? Thanks!`,
    fragmen: `Hey Serat Cerita! ${who}I'm into the Fragmen Series. What pieces are available, what sizes, and how do I order? Thanks!`,
    duta: `Hey Serat Cerita! ${who}I'd like to become a Duta Serat Cerita. How do I sign up, what are the rules and how does the commission work? Thanks!`,
    school: `Hey Serat Cerita! ${who}We'd love to talk about a collab with our school or community, like batch jackets or a workshop. When could we set up a quick chat? Thanks!`,
  };
  return (lang === "id" ? id : en)[topic];
}

const Ctx = createContext<(t?: Topic) => void>(() => {});
export const useChat = () => useContext(Ctx);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState<Topic>("order");
  const value = useMemo(() => (t?: Topic) => { if (t) setTopic(t); setOpen(true); }, []);
  return (
    <Ctx.Provider value={value}>
      {children}
      {open && <Composer topic={topic} setTopic={setTopic} onClose={() => setOpen(false)} />}
    </Ctx.Provider>
  );
}

function Composer({ topic, setTopic, onClose }: { topic: Topic; setTopic: (t: Topic) => void; onClose: () => void }) {
  const { t, lang } = useI18n();
  const toast = useToast();
  const [v, setV] = useState<Vars>({ name: "", org: "", product: "", qty: "" });
  const [msg, setMsg] = useState("");
  const [edited, setEdited] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLButtonElement>(null);

  useEffect(() => { if (!edited) setMsg(template(topic, v, lang)); }, [topic, v, lang, edited]);
  useEffect(() => {
    lockScroll(true);
    const prev = document.activeElement as HTMLElement | null;
    first.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { lockScroll(false); window.removeEventListener("keydown", onKey); prev?.focus?.({ preventScroll: true }); };
  }, [onClose]);

  const L_ = (id: string, en: string) => (lang === "id" ? id : en);
  const wa = `https://wa.me/${CONTACT.wa}?text=${encodeURIComponent(msg)}`;
  const mail = `mailto:${CONTACT.email}?subject=${encodeURIComponent(L_("Pertanyaan untuk Serat Cerita", "Question for Serat Cerita"))}&body=${encodeURIComponent(msg)}`;

  return (
    <div className="cc" role="dialog" aria-modal="true" aria-labelledby="cc-title" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} data-lenis-prevent>
      <div className="cc__panel" ref={panel}>
        <div className="cc__head">
          <span className="cc__avatar" aria-hidden="true"><WaIcon /></span>
          <div>
            <h2 id="cc-title">{L_("Chat Serat Cerita", "Chat with Serat Cerita")}</h2>
            <p>{L_("Pilih topik, pesannya sudah kami siapkan.", "Pick a topic, we've drafted the message for you.")}</p>
          </div>
          <button className="cc__x" onClick={onClose} aria-label={L_("Tutup", "Close")}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>

        <div className="cc__body">
          <div className="chips chips--wrap" role="radiogroup" aria-label={L_("Topik", "Topic")}>
            {TOPICS.map((o, i) => (
              <button key={o.key} ref={i === 0 ? first : undefined} className="chip chip--sm" role="radio" aria-checked={topic === o.key}
                onClick={() => { setTopic(o.key); setEdited(false); }}>{t(o.label)}</button>
            ))}
          </div>

          <div className="cc__fields">
            <div className="field"><label htmlFor="cc-name">{L_("Nama", "Name")}</label>
              <input id="cc-name" autoComplete="name" value={v.name} onChange={(e) => { setV({ ...v, name: e.target.value }); setEdited(false); }} /></div>
            <div className="field"><label htmlFor="cc-org">{L_("Sekolah / komunitas", "School / crew")}</label>
              <input id="cc-org" value={v.org} onChange={(e) => { setV({ ...v, org: e.target.value }); setEdited(false); }} /></div>
            {(topic === "order" || topic === "price" || topic === "design") && (
              <>
                <div className="field"><label htmlFor="cc-prod">{L_("Produk", "Product")}</label>
                  <select id="cc-prod" value={v.product} onChange={(e) => { setV({ ...v, product: e.target.value }); setEdited(false); }}>
                    <option value="">{L_("Pilih produk", "Pick a product")}</option>
                    {PRODUCTS.map((p) => <option key={p.en} value={t(p)}>{t(p)}</option>)}
                  </select></div>
                {topic !== "design" && (
                  <div className="field"><label htmlFor="cc-qty">{L_("Jumlah (pcs)", "Quantity (pcs)")}</label>
                    <input id="cc-qty" inputMode="numeric" value={v.qty} onChange={(e) => { setV({ ...v, qty: e.target.value.replace(/\D/g, "").slice(0, 5) }); setEdited(false); }} /></div>
                )}
              </>
            )}
          </div>

          <div className="field">
            <label htmlFor="cc-msg">{L_("Pesan", "Message")}
              {edited && <button type="button" className="link" onClick={() => setEdited(false)}>{L_("Kembalikan template", "Reset template")}</button>}
            </label>
            <textarea id="cc-msg" rows={5} value={msg} onChange={(e) => { setMsg(e.target.value); setEdited(true); }} />
          </div>
        </div>

        <div className="cc__foot">
          <a className="btn btn--gold btn--wide" href={wa} target="_blank" rel="noopener" onClick={() => { toast(L_("WhatsApp dibuka", "WhatsApp opened")); onClose(); }}>
            <WaIcon />{L_("Kirim lewat WhatsApp", "Send on WhatsApp")}
          </a>
          <div className="cc__minor">
            <a className="link" href={mail}>{L_("Kirim lewat email", "Send via email")}</a>
            <button type="button" className="link" onClick={async () => { if (await copyText(msg)) toast(L_("Pesan disalin", "Message copied")); }}>{L_("Salin pesan", "Copy message")}</button>
            <span className="cc__num">{CONTACT.phoneDisplay}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
