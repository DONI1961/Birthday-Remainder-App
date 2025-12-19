"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cake, Users, History, ImageIcon, CalendarDays, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const navItems = [
  { href: "/", label: "Home", icon: Cake, tourId: "nav-home" },
  { href: "/contacts", label: "Contacts", icon: Users, tourId: "nav-contacts" },
  { href: "/calendar", label: "Calendar", icon: CalendarDays, tourId: "nav-calendar" },
  { href: "/history", label: "History", icon: History, tourId: "nav-history" },
  { href: "/gallery", label: "Gallery", icon: ImageIcon, tourId: "nav-gallery" },
  { href: "/profile", label: "Profile", icon: User, tourId: "nav-profile" },
];


export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-auto px-4 md:relative md:bottom-auto md:left-auto md:translate-x-0 md:px-0">
      <div className="flex items-center gap-1.5 px-3 py-2 rounded-[32px] border border-white/5 bg-zinc-900/60 backdrop-blur-2xl md:flex-col md:items-stretch md:justify-start md:p-5 md:bg-zinc-950/50 md:rounded-none md:border-r">

        <div className="hidden md:flex md:mb-6 md:items-center md:gap-3">
          <Link href="/" className="flex items-center gap-2" data-tour="nav-logo">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white shadow-[0_0_30px_rgba(255,255,255,0.15)]">
              <Cake className="h-3.5 w-3.5 text-zinc-900" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-[13px] font-light text-white leading-none">Birthday</span>
              <span className="font-serif text-[13px] italic text-indigo-400 leading-none">Wishes</span>
            </div>
          </Link>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              data-tour={item.tourId}
              onClick={async () => {
                try {
                  await Haptics.impact({ style: ImpactStyle.Light });
                } catch {
                  // Ignore if haptics fail or on web
                }
              }}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 rounded-2xl px-3 py-1.5 text-[10px] font-medium transition-all active:scale-90 min-w-[56px] md:flex-row md:gap-3 md:px-4 md:py-2.5 md:text-[13px] md:min-h-0 md:justify-start md:rounded-full",
                isActive
                  ? "text-zinc-900"
                  : "text-zinc-500 hover:text-white"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-pill"
                  className="absolute inset-0 bg-white rounded-2xl md:rounded-full"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <Icon className={cn("h-4 w-4 relative z-10", isActive && "text-zinc-900")} />
              <span className="leading-tight tracking-wide relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
