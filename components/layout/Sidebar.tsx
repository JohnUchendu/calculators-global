
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CATEGORIES,
  TOOLS_BY_CATEGORY,
  CATEGORY_COLORS,
  type Category,
} from "@/lib/constants";

export default function Sidebar() {
  const pathname = usePathname();

  // Only show categories that have ready tools
  const readyCategories = CATEGORIES.filter((cat) =>
    TOOLS_BY_CATEGORY[cat].some((t) => t.ready !== false)
  );

  const activeCategory = readyCategories.find((cat) =>
    TOOLS_BY_CATEGORY[cat].some((t) => pathname === `/${t.slug}`)
  );

  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0">
      <div className="sticky top-20 overflow-y-auto max-h-[calc(100vh-5rem)] pr-1 pb-8">

        <Link
          href="/"
          className={`flex items-center gap-2 px-3 py-2 mb-4 rounded-lg text-sm font-medium transition-colors ${
            pathname === "/"
              ? "bg-green-50 text-green-700"
              : "text-gray-500 hover:text-gray-800 hover:bg-gray-100"
          }`}
        >
          <span>🏠</span> All calculators
        </Link>

        <nav className="space-y-5">
          {readyCategories.map((cat) => {
            const colors = CATEGORY_COLORS[cat];
            const tools  = TOOLS_BY_CATEGORY[cat].filter((t) => t.ready !== false);

            return (
              <div key={cat}>
                <div className="flex items-center gap-2 px-3 mb-1">
                  <span className={`inline-block w-2 h-2 rounded-full ${colors.dot}`} />
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    {cat}
                  </span>
                </div>

                <ul className="space-y-0.5">
                  {tools.map((tool) => {
                    const isActive = pathname === `/${tool.slug}`;
                    return (
                      <li key={tool.slug}>
                        <Link
                          href={`/${tool.slug}`}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors group ${
                            isActive
                              ? `${colors.bg} ${colors.text} font-medium`
                              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                          }`}
                        >
                          <span className={`w-0.5 h-4 rounded-full transition-all ${isActive ? colors.dot : "bg-transparent"}`} />
                          <tool.icon className="w-4 h-4 text-gray-400 shrink-0" strokeWidth={2} />
                          <span className="truncate">{tool.shortTitle}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="mt-8 mx-3 p-3 bg-green-50 border border-green-100 rounded-xl">
          <p className="text-xs text-green-700 font-medium mb-0.5">
            Free calculators
          </p>
          <p className="text-xs text-green-600">
            No sign-up. Just maths.
          </p>
        </div>
      </div>
    </aside>
  );
}