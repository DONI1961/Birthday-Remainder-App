"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cake, Users, History, ImageIcon, CalendarDays, User } from "lucide-react";
import { cn } from "@/lib/utils";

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
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/5 bg-zinc-950/80 backdrop-blur-2xl md:relative md:bottom-auto md:border-t-0 md:border-r md:border-white/5 md:bg-zinc-950/50 safe-area-bottom">
          <div className="flex items-center justify-around px-2 pb-2 pt-2 md:flex-col md:items-stretch md:justify-start md:gap-1.5 md:p-5" style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom, 0px))" }}>
            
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
                      className={cn(
                        "flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1 text-[9px] font-medium transition-all active:scale-95 min-w-[48px] min-h-[38px] md:flex-row md:gap-3 md:px-4 md:py-2.5 md:text-[13px] md:min-h-0 md:justify-start md:rounded-full",
                      isActive
                        ? "bg-white text-zinc-900 shadow-[0_0_30px_rgba(255,255,255,0.15)]"
                        : "text-zinc-500 hover:bg-white/5 hover:text-white"
                    )}
                >
                  <Icon className={cn("h-4 w-4", isActive && "text-zinc-900")} />
                  <span className="leading-tight tracking-wide">{item.label}</span>
                </Link>
            );
          })}
        </div>
    </nav>
  );
}
