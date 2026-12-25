import Link from "next/link";
import { Logo } from "@/components/logo";
import { BagPhoto } from "@/components/shop/bag-photo";
import { CategoryIndex } from "@/components/shop/category-index";
import { Countdown } from "@/components/shop/countdown";
import { Hook } from "@/components/shop/hook";
import { ProductGrid } from "@/components/shop/product-grid";
import { RailHero, type Hung } from "@/components/shop/rail-hero";
import type { HomeSection } from "@/generated/prisma/client";
import { bagOf, PHOTO_ONLY } from "@/config/three-d";
import { db } from "@/lib/db";
import { inr } from "@/lib/format";
import { cardInclude, getBagFor, getCategories, getLogoBags, getRecent, toCard } from "@/lib/products";

function Head({ s }: { s: HomeSection }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 md:mb-12">
      <div>
        <h2 className="display text-[2.6rem] md:text-7xl">{s.title}</h2>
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
      const list = await Promise.all(cats.map(async (c) => ({ slug: c.slug, name: c.name, text: c.description, count: c._count.products, bag: await getBagFor(c.image) })));
      return <section className="wrap"><Head s={s} /><CategoryIndex cats={list} /></section>;
    }
    case "tools": {
      const bags = await getLogoBags();
      return (
        <section className="wrap grid gap-px lg:grid-cols-2">
          {bags[0] && (
            <Link href="/logo-preview" className="group grid grid-cols-[1fr_9rem] border border-line hover:border-ink sm:grid-cols-[1fr_15rem]">
              <span className="flex flex-col p-6 md:p-10">
                <span className="display block text-4xl md:text-5xl">{s.title}</span>
                <span className="mt-3 block text-soft">{s.subtitle}</span>
                <span className="link mt-8 self-start lg:mt-auto">Try it now</span>
              </span>
              <span className="wall relative block min-h-72">
                <span className="rail block" />
                <Hook />
                <BagPhoto bag={await getBagFor(bags[0].image)} move="sway" range={0.3} zoom={1.16} className="absolute inset-x-0 top-[12%] h-[80%]" photoClass="p-[8%]" />
                <span aria-hidden className="absolute top-[56%] left-1/2 -translate-x-1/2 border border-ink bg-white px-2.5 py-1 text-sm font-semibold whitespace-nowrap">Your logo</span>
              </span>
            </Link>
          )}
          <Link href="/find-a-bag" className="flex flex-col bg-aqua p-6 hover:bg-mist md:p-10">
            <span className="display block text-4xl md:text-5xl">Not sure which bag?</span>
            <span className="mt-3 block max-w-sm">Answer a few quick questions and see what suits you.</span>
            <span className="mt-8 self-start font-semibold underline decoration-ink decoration-[3px] underline-offset-4 lg:mt-auto lg:pt-24">Find my bag</span>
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
        <section className="bg-aqua">
          <div className="wrap grid items-center gap-8 py-12 md:grid-cols-2 md:py-16">
            <div>
              <h2 className="display mb-3 text-[2.6rem] md:text-7xl">{s.title}</h2>
              <p className="mb-6 max-w-md text-lg">{s.subtitle}</p>
              {s.endsAt && <Countdown endsAt={s.endsAt.toISOString()} />}
              {s.buttonText && s.link && <Link href={s.link} className="btn btn-main mt-7 px-7">{s.buttonText}</Link>}
            </div>
            {s.image && <img src={s.image} alt="" width={1000} height={800} loading="lazy" className="max-h-96 w-full bg-white object-contain p-6 max-md:order-first max-md:max-h-56" />}
          </div>
        </section>
      );
    case "story":
      return (
        <section className="wrap">
          <div className="grid items-start gap-10 border-t border-ink pt-10 md:pt-14 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
            <h2 className="display text-[2.8rem] md:text-7xl lg:text-8xl">{s.title}</h2>
            <div>
              <Logo className="mb-8 h-28 md:h-36" />
              <p className="mb-6 text-lg text-soft">{s.subtitle}</p>
              {s.buttonText && s.link && <Link href={s.link} className="link">{s.buttonText}</Link>}
            </div>
          </div>
        </section>
      );
    default:
      return null;
  }
}

export default async function Home() {
  const [banners, sections, recent, rows] = await Promise.all([
    db.banner.findMany({ where: { active: true }, orderBy: [{ sort: "asc" }, { id: "asc" }] }),
    db.homeSection.findMany({ where: { enabled: true }, orderBy: { sort: "asc" } }),
    getRecent(),
    db.product.findMany({ where: { active: true }, include: cardInclude, orderBy: [{ categoryId: "asc" }, { id: "asc" }] }),
  ]);
  // The banners from the admin panel hang in the middle, with one more bag from each category around them
  const main: Hung[] = await Promise.all(banners.map(async (b) => ({ key: `b${b.id}`, title: b.title, text: b.subtitle, button: b.buttonText, link: b.link, bag: await getBagFor(b.image) })));
  const seen = new Set(main.map((m) => m.bag.src)), cats = new Set<number>();
  const more: Hung[] = [];
  for (const r of [...rows].reverse()) {
    const p = toCard(r);
    if (PHOTO_ONLY.has(p.slug) || cats.has(r.categoryId) || seen.has(p.images[0]) || p.images[0].endsWith(".svg")) continue;
    cats.add(r.categoryId);
    more.push({ key: `p${p.id}`, title: p.name, text: `${p.category}, ${inr(p.price)}`, button: "See this bag", link: `/product/${p.slug}`, bag: bagOf(p) });
  }
  const before = more.slice(0, Math.min(2, more.length));
  return (
    <>
      <RailHero items={[...before, ...main, ...more.slice(before.length)]} start={main.length ? before.length : 0} />
      <div className="mt-20 space-y-24 md:mt-28 md:space-y-36">
        {recent.length > 0 && <section className="wrap"><h2 className="display mb-8 text-[2.6rem] md:text-6xl">Pick up where you left off</h2><ProductGrid products={recent} row /></section>}
        {sections.map((s) => <Section key={s.key} s={s} />)}
      </div>
    </>
  );
}
