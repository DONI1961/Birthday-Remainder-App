"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cake, Users, History, ImageIcon, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: Cake },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/history", label: "History", icon: History },
  { href: "/gallery", label: "Gallery", icon: ImageIcon },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-lg md:relative md:bottom-auto md:border-t-0 md:border-r md:bg-card">
      <div className="flex items-center justify-around px-4 py-3 md:flex-col md:items-stretch md:justify-start md:gap-1 md:p-4">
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
                "flex flex-col items-center gap-1 rounded-xl px-4 py-2 text-xs font-medium transition-all md:flex-row md:gap-3 md:px-4 md:py-3 md:text-sm",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
