import Link from "next/link";

export default function HomePage() {
  const features = [
    {
      icon: "T",
      title: "Table Management",
      desc: "Monitor all tables in real time: available, occupied, reserved, or under maintenance.",
      href: "/tables",
    },
    {
      icon: "R",
      title: "Reservations",
      desc: "Book and manage dining reservations with automatic conflict detection.",
      href: "/reservations",
    },
    {
      icon: "W",
      title: "Waitlist",
      desc: "Add walk-in guests to a live queue with estimated wait times.",
      href: "/waitlist",
    },
    {
      icon: "D",
      title: "Dashboard",
      desc: "Get a bird's-eye view of today's occupancy and upcoming reservations.",
      href: "/dashboard",
    },
  ];

  return (
    <div>
      <div className="text-center py-16">
        <h1 className="font-display text-5xl font-bold text-stone-800 mb-4">TableReserve</h1>
        <p className="text-stone-500 text-lg max-w-lg mx-auto mb-8">
          A restaurant reservation and waitlist management platform.
        </p>
        <div className="flex gap-3 justify-center">
          <Link href="/reservations/new" className="btn-primary text-sm">
            + New Reservation
          </Link>
          <Link href="/dashboard" className="btn-secondary text-sm">
            View Dashboard
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {features.map(({ icon, title, desc, href }) => (
          <Link key={href} href={href} className="card hover:border-brand-300 hover:shadow-md transition-all group">
            <div className="w-9 h-9 rounded-lg bg-brand-100 text-brand-700 font-display font-bold flex items-center justify-center mb-3">
              {icon}
            </div>
            <h2 className="font-display font-bold text-lg text-stone-800 group-hover:text-brand-600 mb-1">{title}</h2>
            <p className="text-stone-500 text-sm">{desc}</p>
          </Link>
        ))}
      </div>

      {/* <div className="mt-10 text-center">
        <span className="inline-flex items-center gap-2 bg-stone-100 text-stone-500 text-xs font-mono px-3 py-1.5 rounded-full">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
          Backend API at http://localhost:5000
        </span>
      </div> */}
    </div>
  );
}
