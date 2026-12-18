"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function TabLink({
  href,
  children,
  variant = "underline",
  matchNested = false,
}: {
  href: string;
  children: React.ReactNode;
  // "segment": equal-width pills inside a grey track, used by the public tournament pages.
  variant?: "underline" | "segment";
  // Keep the tab lit on pages below it too (e.g. Rounds while reading one Round).
  matchNested?: boolean;
}) {
  const pathname = usePathname();
  const active = pathname === href || (matchNested && pathname.startsWith(`${href}/`));

  if (variant === "segment") {
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`flex min-h-11 min-w-0 flex-1 items-center justify-center rounded-lg px-2 text-center text-sm transition-colors ${
          active
            ? "bg-white font-semibold text-neutral-900 ring-1 ring-neutral-200"
            : "text-neutral-500 hover:text-neutral-900"
        }`}
      >
        {children}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={`relative px-3 py-2.5 text-sm transition-colors ${
        active ? "font-medium text-neutral-900" : "text-neutral-500 hover:text-neutral-900"
      }`}
    >
      {children}
      {active && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-neutral-900" />}
    </Link>
  );
}
