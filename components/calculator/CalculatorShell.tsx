"use client";

import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge from "@/components/ui/Badge";
import { type Tool, CATEGORY_COLORS } from "@/lib/constants";
import { GEO_CONFIGS, type GeoKey } from "@/lib/geo";
import { getCalculatorCopy } from "@/lib/calculator-copy";

interface CalculatorShellProps {
  tool: Tool;
  geoKey?: GeoKey;
  children: React.ReactNode;
}

export default function CalculatorShell({ tool, children, geoKey = "global" }: CalculatorShellProps) {
  const colors = CATEGORY_COLORS[tool.category];
  const copy = getCalculatorCopy(tool, GEO_CONFIGS[geoKey]);

  return (
    <div className="w-full">
      {/* Breadcrumb */}
      <Breadcrumb toolTitle={tool.title} category={tool.category} />

      {/* Page header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          {/* Icon */}
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colors.bg}`}>
            <tool.icon className={`w-5 h-5 ${colors.text}`} strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              {copy.heading}
            </h1>
            <Badge category={tool.category} />
          </div>
        </div>
        <p className="text-gray-500 text-sm mt-2 max-w-2xl leading-relaxed">
          {copy.description}
        </p>
      </div>

      {/* Divider */}
      <div className="h-px bg-gray-200 mb-6" />

      {/* Calculator content */}
      <div>{children}</div>
    </div>
  );
}