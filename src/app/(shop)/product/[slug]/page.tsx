import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteReview } from "@/app/actions/shop";
import { ActionButton } from "@/components/action-button";
import { BuyBox } from "@/components/shop/buy-box";
import { Hook } from "@/components/shop/hook";
import { Gallery } from "@/components/shop/gallery";
import { CompareButton, WishButton } from "@/components/shop/product-actions";
import { PackBag } from "@/components/shop/pack-bag";
import { ProductGrid } from "@/components/shop/product-grid";
import { ReviewForm } from "@/components/shop/review-form";
import { ShareButton } from "@/components/shop/share-button";
import { TrackView } from "@/components/shop/track-view";
import { Stars } from "@/components/ui";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { date, inr } from "@/lib/format";
import { cardInclude, getCompareIds, getLogoBags, getRecent, getWishlistIds, litresOf, toCard } from "@/lib/products";
import { getSettings } from "@/lib/settings";

type P = { params: Promise<{ slug: string }> };
const load = (slug: string) => db.product.findFirst({ where: { slug, active: true }, include: { ...cardInclude, reviews: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } } } });

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await load((await params).slug);
  return p ? { title: p.name, description: p.description } : { title: "Product not found" };
}

export default async function ProductPage({ params }: P) {
  const row = await load((await params).slug);
  if (!row) notFound();
  const p = toCard(row);
  const [user, wish, compare, s, related, recent, logoBags] = await Promise.all([
    getUser(), getWishlistIds(), getCompareIds(), getSettings(),
    db.product.findMany({ where: { active: true, id: { not: p.id }, categoryId: row.categoryId }, include: cardInclude, take: 4, orderBy: { ratingAvg: "desc" } }),
    getRecent(p.id), getLogoBags(),
  ]);
  const mine = user ? row.reviews.find((r) => r.userId === user.id) : undefined;
  const bought = new Set((await db.order.findMany({ where: { status: "Delivered", items: { some: { productId: p.id } } }, select: { userId: true } })).map((o) => o.userId));
  const litres = litresOf(row.details);
  const details = row.details.split("\n").filter(Boolean);

  return (
    <>
    {/* The bag hangs in the middle, its story on the left, the order box on the right */}
    <section className="wall relative">
      <div className="rail" />
      <div className="wrap grid gap-x-10 gap-y-4 pt-5 pb-10 md:grid-cols-2 lg:grid-cols-[1fr_1.35fr_20rem] xl:grid-cols-[1fr_1.5fr_21rem]">
        <div className="lg:pt-6">
          <nav aria-label="Breadcrumb" className="on-panel mb-4 text-sm">
            <Link href="/shop" className="inline-block py-1 hover:underline">Shop</Link> <span aria-hidden className="mx-1">/</span>{" "}
            <Link href={`/shop?category=${p.categorySlug}`} className="inline-block py-1 hover:underline">{p.category}</Link>
          </nav>
          <h1 className="display on-panel mb-4 text-[2.6rem] md:text-5xl xl:text-6xl">{p.name}</h1>
          <p className="on-panel mb-4 max-w-prose text-lg">{p.description}</p>
          {p.reviews > 0 ? <a href="#reviews" className="inline-block py-1"><Stars value={p.rating} count={p.reviews} /></a> : <a href="#reviews" className="link text-sm">Be the first to review</a>}
        </div>
        <div className="relative md:row-span-2 lg:row-span-1 lg:-mt-5"><Hook cord="h-[30%] max-md:hidden" /><Gallery key={p.id} slug={p.slug} panel="" images={p.images} name={p.name} /></div>
        <div className="self-start bg-white p-5 lg:mt-6 lg:p-6">
          <BuyBox key={p.id} p={p} lowAt={Number(s.lowStockAt)} buyNow />
          <div className="mt-3 flex flex-wrap gap-x-1">
            <WishButton id={p.id} on={wish.includes(p.id)} text className="btn btn-sm px-2 hover:bg-mist" />
            <CompareButton id={p.id} on={compare.includes(p.id)} text className="btn btn-sm px-2 hover:bg-mist" />
            <ShareButton title={p.name} />
          </div>
          <p className="mt-3 border-t border-line pt-3 text-sm text-soft">Free delivery on orders above {inr(Number(s.freeShippingAbove))}. Cash on Delivery available. <Link href="/returns" className="link text-ink">Return policy</Link></p>
        </div>
      </div>
    </section>
    <div className="wrap">
      {details.length > 0 && (
        <section className="pt-14">
          <h2 className="h2 mb-5">Details</h2>
          <dl className="grid border-t border-ink sm:grid-cols-2 lg:grid-cols-4">
            {details.map((d) => { const [k, ...v] = d.split(":"); return <div key={d} className="border-b border-line py-4 pr-6"><dt className="text-sm text-soft">{v.length ? k : "Also"}</dt><dd className="text-xl">{v.length ? v.join(":").trim() : k}</dd></div>; })}
          </dl>
        </section>
      )}
      <section className="mt-14 grid gap-px lg:grid-cols-2">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-mist p-6 md:p-8">
          <p><span className="block text-2xl">Need 10 or more?</span>Ask for a bulk price, with your logo if you like.</p>
          <Link href={`/bulk-enquiry?product=${p.slug}`} className="btn btn-main">Get a bulk quote</Link>
        </div>
        {logoBags.some((b) => b.slug === p.slug) && (
          <div className="flex flex-wrap items-center justify-between gap-4 bg-aqua p-6 md:p-8">
            <p><span className="block text-2xl">Your logo, on this bag</span>Upload it and move it into place.</p>
            <Link href={`/logo-preview?product=${p.slug}`} className="btn btn-main">See your logo on this bag</Link>
          </div>
        )}
      </section>

      {litres >= 8 && <PackBag litres={litres} laptop={/laptop/i.test(row.name + row.description + row.details)} />}

      <section id="reviews" className="mt-20 scroll-mt-36 border-t border-line pt-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <h2 className="h2 mb-3">Reviews</h2>
            {p.reviews > 0 && <p className="mb-6 flex items-center gap-3"><span className="display text-4xl">{p.rating.toFixed(1)}</span> <Stars value={p.rating} count={p.reviews} /></p>}
            {user ? <ReviewForm key={mine?.id ?? 0} productId={p.id} review={mine && { rating: mine.rating, title: mine.title, body: mine.body }} /> : (
              <p>Have you used this? <Link href={`/login?next=/product/${p.slug}`} className="link">Log in to write a review</Link></p>
            )}
          </div>
          {row.reviews.length ? (
            <ul className="divide-y divide-line">
              {row.reviews.map((r) => (
                <li key={r.id} className="py-5 first:pt-0">
                  <Stars value={r.rating} />
                  <h3 className="mt-1.5 font-bold">{r.title}</h3>
                  <p className="mt-1 max-w-prose whitespace-pre-line">{r.body}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 text-sm text-soft">
                    {r.user.name}, {date(r.createdAt)} {bought.has(r.userId) && <span className="tag bg-mist text-ink">Bought this</span>}
                    {user && (r.userId === user.id || user.role === "ADMIN") && <ActionButton action={deleteReview.bind(null, r.id)} confirm="Delete this review?" confirmLabel="Delete review" className="py-2 font-semibold text-bad underline">Delete</ActionButton>}
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="rounded-none bg-mist p-6">No reviews yet. Yours could be the first.</p>}
        </div>
      </section>

      {related.length > 0 && <section className="mt-20"><h2 className="h2 mb-7">More in {p.category}</h2><ProductGrid products={related.map(toCard)} row /></section>}
      {recent.length > 0 && <section className="mt-20"><h2 className="h2 mb-7">Recently viewed</h2><ProductGrid products={recent} row /></section>}
      <TrackView id={p.id} />
    </div>
    </>
  );
}
