import { AccountNav } from "@/components/shop/account-nav";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <div className="wrap pt-6 md:pt-10"><AccountNav /><div className="mx-auto min-w-0 max-w-5xl">{children}</div></div>;
}
