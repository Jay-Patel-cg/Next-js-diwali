import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatisticsCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  tone?: "terracotta" | "green" | "amber" | "espresso";
}

const TONE_CLASSES = {
  terracotta: "border-[#F2D5CD] bg-[#FDF1ED] text-[#C84B31]",
  green: "border-green-200 bg-green-50 text-green-700",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  espresso: "border-stone-200 bg-stone-100 text-stone-800",
};

export function StatisticsCard({
  label,
  value,
  icon: Icon,
  tone = "terracotta",
}: StatisticsCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-xs font-medium text-stone-500">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-stone-900">
            {value}
          </p>
        </div>
        <div
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-xl border",
            TONE_CLASSES[tone]
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}
