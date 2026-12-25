import { AccountNav } from "@/components/shop/account-nav";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="paper min-h-dvh">
      <div aria-hidden className="tape h-7" />
      <div className="wrap py-6 md:py-10"><AccountNav /><div className="min-w-0 rounded-[2rem] bg-white p-5 md:p-10">{children}</div></div>
    </div>
  );
}
