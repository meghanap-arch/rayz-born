import Link from "next/link";
import { Logo } from "@/components/logo";
import { getCategories, hasSale } from "@/lib/products";
import { getSettings } from "@/lib/settings";

export async function Footer() {
  const [s, cats, sale] = await Promise.all([getSettings(), getCategories(), hasSale()]);
  const social = ([["Instagram", s.instagram], ["Facebook", s.facebook], ["WhatsApp", s.whatsapp]] as const).filter(([, u]) => u);
  const cols: [string, [string, string][]][] = [
    ["Shop", [...cats.map((c): [string, string] => [c.name, `/shop?category=${c.slug}`]), ...(sale ? [["On sale", "/shop?sale=1"] as [string, string]] : [])]],
    ["Help", [["Track your order", "/account/orders"], ["Returns and refunds", "/returns"], ["Contact", "/contact"], ["Bulk orders", "/bulk-enquiry"], ["Find my bag", "/find-a-bag"], ["See your logo on a bag", "/logo-preview"]]],
    ["Company", [["About", "/about"], ["Privacy policy", "/privacy"], ["Terms", "/terms"]]],
  ];
  return (
    <footer className="mt-28 bg-mist">
      <div className="wrap py-14 md:py-20">
        {s.announcement && <p className="display mb-12 max-w-4xl text-3xl md:text-5xl">{s.announcement}</p>}
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_1.4fr]">
          {cols.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2 className="mb-3 font-semibold">{title}</h2>
              <ul>{links.map(([l, h]) => <li key={l}><Link href={h} className="inline-block py-1.5 text-soft hover:text-ink hover:underline">{l}</Link></li>)}</ul>
            </nav>
          ))}
          <address className="col-span-2 space-y-1 text-soft not-italic sm:col-span-3 lg:col-span-1">
            <Logo className="mb-4 h-24 p-1.5" />
            <p>{s.address}</p>
            {s.hours && <p>{s.hours}</p>}
            <p><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="inline-block py-1 font-semibold text-ink hover:underline">{s.phone}</a></p>
            {s.email && <p><a href={`mailto:${s.email}`} className="inline-block py-1 font-semibold break-all text-ink hover:underline">{s.email}</a></p>}
            {social.length > 0 && <p className="flex gap-5">{social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="py-1 font-semibold text-ink hover:underline">{n}</a>)}</p>}
          </address>
        </div>
      </div>
      <p className="wrap border-t border-line py-5 text-sm text-soft">© {new Date().getFullYear()} {s.brandName}, established {s.established}. {s.tagline}.</p>
    </footer>
  );
}
