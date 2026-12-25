import Link from "next/link";
import { Scissors } from "lucide-react";
import { Logo } from "@/components/logo";
import { BagPhoto } from "@/components/shop/bag-photo";
import { Countdown } from "@/components/shop/countdown";
import { MatHero } from "@/components/shop/mat-hero";
import { ProductGrid } from "@/components/shop/product-grid";
import type { HomeSection } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { cardInclude, getBagFor, getCategories, getLogoBags, getRecent, getSpecsFor, toCard } from "@/lib/products";

function Head({ s }: { s: HomeSection }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div>
        <h2 className="display text-[2.6rem] md:text-6xl">{s.title}</h2>
        {s.subtitle && <p className="mt-2 text-lg text-soft">{s.subtitle}</p>}
      </div>
      {s.buttonText && s.link && <Link href={s.link} className="link py-1">{s.buttonText}</Link>}
    </div>
  );
}

async function Section({ s }: { s: HomeSection }) {
  switch (s.key) {
    case "categories": {
      const cats = await getCategories();
      if (!cats.length) return null;
      const list = await Promise.all(cats.map(async (c) => ({ ...c, bag: await getBagFor(c.image) })));
      return (
        <section className="wrap">
          <Head s={s} />
          {/* Paper pattern pieces, waiting to be cut */}
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {list.map((c, i) => (
              <li key={c.id}>
                <Link href={`/shop?category=${c.slug}`} className="group piece flex h-full flex-col p-5 shadow-[0_1px_0_rgb(42_49_66/0.25)] md:p-7" style={{ borderRadius: ["3.5rem 1rem 1rem 1rem", "1rem 1rem 3.5rem 1rem", "1rem 3.5rem 1rem 1rem", "1rem 1rem 1rem 3.5rem", "3.5rem 1rem 3.5rem 1rem", "1rem 3.5rem 1rem 3.5rem"][i % 6] }}>
                  <Scissors aria-hidden size={24} className="absolute top-0 left-1/4 z-10 rotate-0 bg-transparent transition-[left] duration-700 ease-out group-hover:left-2/3" />
                  <BagPhoto bag={c.bag} plain zoom={1.14} className="h-36 w-full md:h-52" photoClass="p-2" />
                  <span className="display mt-3 block text-2xl md:text-[2rem]">{c.name}</span>
                  <span className="mt-1 block text-soft">{c._count.products} bags</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      );
    }
    case "tools": {
      const bags = await getLogoBags();
      return (
        <section className="wrap grid gap-4 xl:grid-cols-[2fr_1fr]">
          {bags[0] && (
            <div className="grid overflow-hidden rounded-[2rem] bg-ink text-white on-ink sm:grid-cols-[1.3fr_1fr]">
              <div className="p-7 md:p-10">
                <h2 className="display text-4xl md:text-6xl">{s.title}</h2>
                <ol className="mt-6 space-y-3 text-lg">
                  {["Pick a bag and upload your logo", "Move it to where you want it", "Send it to us for a price"].map((x, i) => <li key={x} className="flex items-center gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-tape font-bold text-ink">{i + 1}</span>{x}</li>)}
                </ol>
                <div className="mt-7 flex flex-wrap gap-3"><Link href="/logo-preview" className="btn btn-aqua">Try it now</Link><Link href="/bulk-enquiry" className="btn border border-white/60 hover:bg-white hover:text-ink">Bulk orders</Link></div>
              </div>
              <div className="mat relative min-h-80">
                <BagPhoto bag={await getBagFor(bags[0].image)} move="sway" range={0.3} zoom={1.16} className="absolute inset-3" photoClass="p-[8%]" />
                <span aria-hidden className="pointer-events-none absolute top-[56%] left-1/2 -translate-x-1/2 -rotate-3 rounded-lg bg-white px-3 py-1 font-bold whitespace-nowrap text-ink outline-2 outline-offset-4 outline-ink outline-dashed">Your logo</span>
              </div>
            </div>
          )}
          <Link href="/find-a-bag" className="flex flex-col justify-between gap-10 rounded-[2rem] bg-tape p-7 text-ink hover:bg-aqua md:p-10">
            <span><span className="display block text-4xl md:text-5xl">Not sure which bag?</span><span className="mt-3 block text-lg">Answer a few quick questions and see what suits you.</span></span>
            <span className="btn btn-main self-start">Find my bag</span>
          </Link>
        </section>
      );
    }
    case "new":
    case "sale": {
      const sale = s.key === "sale";
      const rows = await db.product.findMany({
        where: { active: true, ...(sale ? { discount: { gt: 0 } } : {}) }, include: cardInclude,
        orderBy: sale ? [{ discount: "desc" }, { id: "asc" }] : [{ createdAt: "desc" }, { id: "desc" }], take: 8,
      });
      if (!rows.length) return null;
      return <section className="wrap"><Head s={s} /><ProductGrid products={rows.map(toCard)} row /></section>;
    }
    case "offer":
      if (s.endsAt && s.endsAt < new Date()) return null; // hides itself when the time is up
      return (
        <section className="wrap">
          <div className="grid items-center gap-8 rounded-[2rem] bg-tape p-7 md:grid-cols-2 md:p-12">
            <div>
              <h2 className="display mb-3 text-[2.5rem] md:text-6xl">{s.title}</h2>
              <p className="mb-6 max-w-md text-lg">{s.subtitle}</p>
              {s.endsAt && <Countdown endsAt={s.endsAt.toISOString()} />}
              {s.buttonText && s.link && <Link href={s.link} className="btn btn-main mt-7 px-7">{s.buttonText}</Link>}
            </div>
            {s.image && <img src={s.image} alt="" width={1000} height={800} loading="lazy" className="max-h-96 w-full rounded-2xl bg-white object-contain p-6 max-md:order-first max-md:max-h-56" />}
          </div>
        </section>
      );
    case "story":
      return (
        <section className="mat">
          <div aria-hidden className="tape h-7" />
          <div className="wrap grid items-center gap-10 py-14 md:py-20 xl:grid-cols-[1fr_1.4fr]">
            <div className="piece mx-auto w-full max-w-sm rounded-[2.5rem_1rem_1rem_1rem] p-10"><Logo className="h-auto w-full" /></div>
            <div>
              <h2 className="display mb-5 text-[2.8rem] md:text-7xl">{s.title}</h2>
              <p className="mb-6 max-w-xl text-lg font-medium">{s.subtitle}</p>
              {s.buttonText && s.link && <Link href={s.link} className="btn btn-main px-7">{s.buttonText}</Link>}
            </div>
          </div>
        </section>
      );
    default:
      return null;
  }
}

export default async function Home() {
  const [banners, sections, recent] = await Promise.all([
    db.banner.findMany({ where: { active: true }, orderBy: [{ sort: "asc" }, { id: "asc" }] }),
    db.homeSection.findMany({ where: { enabled: true }, orderBy: { sort: "asc" } }),
    getRecent(),
  ]);
  const slides = await Promise.all(banners.map(async (b) => ({ id: b.id, title: b.title, subtitle: b.subtitle, buttonText: b.buttonText, link: b.link, bag: await getBagFor(b.image), specs: await getSpecsFor(b.image) })));
  return (
    <div className="paper">
      <MatHero slides={slides} />
      <div className="space-y-16 pt-14 md:space-y-24 md:pt-20">
        {sections.map((s) => <Section key={s.key} s={s} />)}
        {recent.length > 0 && <section className="wrap pb-20"><h2 className="display mb-6 text-[2.6rem] md:text-5xl">Back on your table</h2><ProductGrid products={recent} row /></section>}
      </div>
    </div>
  );
}
