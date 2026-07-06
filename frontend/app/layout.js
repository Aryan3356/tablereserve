import "../styles/globals.css";
import Link from "next/link";

export const metadata = {
  title: "TableReserve",
  description: "Restaurant Reservation & Waitlist Management",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav className="bg-white border-b border-stone-200 sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
            <Link href="/" className="font-display text-xl font-bold text-brand-600 tracking-tight">
              TableReserve
            </Link>
            <div className="flex gap-1">
              {[
                { href: "/dashboard", label: "Dashboard" },
                { href: "/tables", label: "Tables" },
                { href: "/reservations", label: "Reservations" },
                { href: "/waitlist", label: "Waitlist" },
              ].map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="px-3 py-1.5 text-sm font-medium text-stone-600 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </nav>
        <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
