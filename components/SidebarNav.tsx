"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Package, Palette, Settings } from "lucide-react";

const primaryLinks = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: BarChart3,
    exact: true,
  },
  {
    href: "/dashboard/products",
    label: "Products",
    icon: Package,
  },
  {
    href: "/dashboard/design",
    label: "Design",
    icon: Palette,
  },
];

function isCurrentPath(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname.startsWith(href);
}

export default function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {primaryLinks.map((link) => {
        const Icon = link.icon;
        const isActive = isCurrentPath(pathname, link.href, link.exact);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`group relative flex items-center gap-3 overflow-hidden rounded-lg px-3 py-2.5 text-sm font-bold transition-all duration-300 ease-out ${
              isActive
                ? "text-primary-text bg-surface shadow-sm ring-1 ring-border-accent"
                : "text-secondary-text hover:text-primary-text hover:bg-surface/70"
            }`}
          >
            <span className="absolute inset-0 bg-gradient-to-r from-accent-teal/12 via-accent-teal/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <span
              className={`absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-r bg-accent-teal transition-all duration-300 ${
                isActive ? "opacity-100" : "opacity-0 group-hover:opacity-60"
              }`}
            />
             
            <span
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-all duration-300 ${
                isActive
                  ? "bg-accent-teal text-white shadow-sm"
                  : "bg-background text-secondary-text group-hover:bg-accent-teal/10 group-hover:text-accent-teal"
              }`}
            >
              <Icon className="h-4 w-4 stroke-[2.4px]" />
            </span>
             
            <span className="relative z-10">{link.label}</span>
            {isActive && (
              <span className="relative z-10 ml-auto h-1.5 w-1.5 rounded-full bg-accent-teal" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function SidebarSettingsLink() {
  const pathname = usePathname();
  const isActive = isCurrentPath(pathname, "/dashboard/settings");

  return (
    <Link
      href="/dashboard/settings"
      className={`group relative flex items-center gap-3 overflow-hidden rounded-lg border px-3 py-2.5 text-sm font-bold transition-all duration-300 ease-out ${
        isActive
          ? "border-accent-teal/25 bg-accent-teal/10 text-primary-text shadow-sm"
          : "border-border-accent bg-surface/45 text-secondary-text hover:border-accent-teal/25 hover:bg-surface hover:text-primary-text"
      }`}
    >
      <span className="absolute inset-0 bg-gradient-to-r from-accent-teal/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <span
        className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-all duration-300 ${
          isActive
            ? "bg-accent-teal text-white"
            : "bg-background text-secondary-text group-hover:text-accent-teal"
        }`}
      >
        <Settings className="h-4 w-4 stroke-[2.4px]" />
      </span>
      <span className="relative z-10 min-w-0 flex-1">Settings</span>
      <span className="relative z-10 text-[10px] font-black uppercase tracking-wider text-secondary-text/70">
        Account
      </span>
    </Link>
  );
}
