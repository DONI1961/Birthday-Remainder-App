"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cake, Users, History, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: Cake },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/history", label: "History", icon: History },
  { href: "/gallery", label: "Gallery", icon: ImageIcon },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 md:relative md:bottom-auto md:border-t-0 md:border-r md:bg-card safe-area-bottom">
      <div className="flex items-center justify-around px-2 pb-2 pt-2 md:flex-col md:items-stretch md:justify-start md:gap-1 md:p-4" style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom, 0px))" }}>
        <div className="hidden md:block md:mb-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Cake className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-serif text-xl font-semibold tracking-tight">Birthday Wishes</span>
          </Link>
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-2xl px-5 py-2 text-[10px] font-medium transition-all active:scale-95 min-w-[64px] min-h-[52px] md:flex-row md:gap-3 md:px-4 md:py-3 md:text-sm md:min-h-0 md:justify-start",
                isActive
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent/80"
              )}
            >
              <Icon className={cn("h-5 w-5 md:h-5 md:w-5", isActive && "animate-pulse")} />
              <span className="leading-tight">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
