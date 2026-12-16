import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Staff console | The Head Shape Clinic",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-[#f3f2ef]">{children}</div>;
}
