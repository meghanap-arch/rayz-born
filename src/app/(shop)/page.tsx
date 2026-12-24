import Link from "next/link";
import { Logo } from "@/components/logo";
import { BagPhoto } from "@/components/shop/bag-photo";
import { Countdown } from "@/components/shop/countdown";
import { ZipHero } from "@/components/shop/zip-hero";
import { ProductGrid } from "@/components/shop/product-grid";
import type { HomeSection } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { cardInclude, getBagFor, getCategories, getLogoBags, getRecent, toCard } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { panelColours } from "@/lib/tint";

function Head({ s }: { s: HomeSection }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div>
        <h2 className="display text-[2.6rem] leading-[0.95] md:text-6xl">{s.title}</h2>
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
      return (
        <section className="wrap">
          <Head s={s} />
          {/* First and fourth categories get the big panels. The pattern repeats if you add more. */}
          <ul className="grid auto-rows-[13rem] grid-cols-2 gap-3 md:auto-rows-[17rem] md:gap-4 lg:grid-cols-4">
            {(await Promise.all(cats.map(async (c) => ({ ...c, bag: await getBagFor(c.image) })))).map((c, i) => (
              <li key={c.id} className={["col-span-2 row-span-2", "", "", "col-span-2", "lg:col-span-2", "lg:col-span-2"][i % 6]}>
                <Link href={`/shop?category=${c.slug}`} className={`group panel-${[1, 2, 3, 4, 2, 1][i % 6]} relative block size-full overflow-hidden rounded-md`}>
                  <BagPhoto bag={c.bag} sharp={i % 6 === 0} zoom={1.2} className={`absolute ${i % 6 === 0 ? "inset-x-0 bottom-0 mx-auto h-[74%] w-[92%] md:right-2 md:left-auto md:mx-0 md:h-[84%] md:w-[80%]" : [1, 2].includes(i % 6) ? "right-0 bottom-1 aspect-square h-[58%] md:right-1 md:h-[64%]" : "right-0 bottom-1 aspect-square h-[70%] max-w-full md:right-2 md:h-[78%]"}`} photoClass="p-[6%]" />
                  <span className="absolute top-4 left-4 md:top-6 md:left-6">
                    <span className={`display on-panel block max-w-[9ch] ${i % 6 === 0 ? "text-6xl leading-[0.88] md:text-8xl" : "text-[1.7rem] leading-[0.95] md:text-[2.6rem]"} ${[3, 4, 5].includes(i % 6) ? "lg:max-w-[12ch]" : ""}`}>{c.name}</span>
                  </span>
                  <span className="absolute bottom-3 left-4 rounded-[3px] bg-ink px-2.5 py-1 text-sm font-semibold text-white md:bottom-5 md:left-6">{c._count.products} bags</span>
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
        <section className="wrap grid gap-4 lg:grid-cols-[1.7fr_1fr]">
          {bags[0] && (
            <Link href="/logo-preview" className="group fabric stitch stitch-thread on-ink grid items-center gap-6 overflow-hidden rounded-md p-8 text-white sm:grid-cols-[1fr_15rem] md:p-12">
              <span>
                <span className="display block text-5xl leading-[0.92] md:text-7xl">{s.title}</span>
                <span className="mt-3 block max-w-sm text-lg text-white/85">{s.subtitle}</span>
                <span className="btn btn-aqua mt-6">Try it now</span>
              </span>
              <span className="plate relative mx-auto block aspect-square w-52 rounded-full sm:w-60">
                <BagPhoto bag={await getBagFor(bags[0].image)} plain move="sway" range={0.3} className="absolute inset-[9%] size-[82%]" photoClass="p-[8%]" />
                <span aria-hidden className="absolute top-[58%] left-1/2 -translate-x-1/2 -rotate-3 rounded-[3px] bg-aqua px-3 py-1 font-bold whitespace-nowrap text-ink outline-1 outline-offset-4 outline-dashed outline-ink group-hover:rotate-0">Your logo</span>
              </span>
            </Link>
          )}
          <Link href="/find-a-bag" className="stitch flex flex-col justify-between gap-8 rounded-md bg-aqua p-8 md:p-12">
            <span><span className="display block text-5xl leading-[0.92]">Not sure which bag?</span><span className="mt-3 block text-lg">Answer a few quick questions and see what suits you.</span></span>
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
        <section className="on-ink bg-ink text-white">
          <div className="wrap grid items-center gap-8 py-12 md:grid-cols-2 md:py-16">
            <div>
              <h2 className="display mb-3 text-[2.5rem] md:text-6xl">{s.title}</h2>
              <p className="mb-6 max-w-md text-lg text-white/85">{s.subtitle}</p>
              {s.endsAt && <Countdown endsAt={s.endsAt.toISOString()} />}
              {s.buttonText && s.link && <Link href={s.link} className="btn btn-aqua mt-7 px-7">{s.buttonText}</Link>}
            </div>
            {s.image && <img src={s.image} alt="" width={1000} height={800} loading="lazy" className={`max-h-96 w-full object-contain max-md:order-first max-md:max-h-56 ${s.image.endsWith(".svg") ? "" : "rounded-md bg-white p-6"}`} />}
          </div>
        </section>
      );
    case "story":
      return (
        <section className="fabric on-ink overflow-hidden text-white">
          <div className="wrap grid items-center gap-12 py-16 md:grid-cols-[1fr_1.2fr] md:py-24 lg:gap-20">
            {/* The woven label you find sewn inside a bag */}
            <div className="stitch stitch-thread mx-auto w-full max-w-md -rotate-2 rounded-[4px] bg-white p-10 text-ink md:p-14"><Logo className="h-auto w-full" /></div>
            <div>
              <h2 className="display mb-5 text-5xl leading-[0.92] md:text-7xl">{s.title}</h2>
              <p className="mb-7 max-w-xl text-lg text-white/90">{s.subtitle}</p>
              {s.buttonText && s.link && <Link href={s.link} className="btn btn-aqua px-7">{s.buttonText}</Link>}
            </div>
          </div>
        </section>
      );
    default:
      return null;
  }
}

export default async function Home() {
  const [banners, sections, recent, s] = await Promise.all([
    db.banner.findMany({ where: { active: true }, orderBy: [{ sort: "asc" }, { id: "asc" }] }),
    db.homeSection.findMany({ where: { enabled: true }, orderBy: { sort: "asc" } }),
    getRecent(), getSettings(),
  ]);
  return (
    <>
      <ZipHero slides={await Promise.all(banners.map(async (b) => ({ ...b, bag: b.image ? await getBagFor(b.image) : null })))} tints={panelColours(s.colorPrimary, s.colorAccent)} />
      <div className="space-y-16 pt-12 md:space-y-24 md:pt-20">{sections.map((x) => <Section key={x.key} s={x} />)}
        {recent.length > 0 && <section className="wrap"><h2 className="display mb-7 text-[2.6rem] leading-[0.95] md:text-6xl">Recently viewed</h2><ProductGrid products={recent} row /></section>}
      </div>
    </>
  );
}
