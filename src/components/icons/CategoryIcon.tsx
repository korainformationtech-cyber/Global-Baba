import { Boxes, Cog, Dumbbell, Lightbulb, Trophy } from "lucide-react";
import type { CategoryIconName } from "@/types/shell";

interface CategoryIconProps {
  name: CategoryIconName;
  className?: string;
}

/**
 * Maps each of the 5 Globalbaba categories to a crisp vector icon.
 */
export function CategoryIcon({
  name,
  className = "h-5 w-5",
}: CategoryIconProps) {
  switch (name) {
    case "forklift":
      return <Boxes className={className} aria-hidden="true" />;
    case "lightbulb":
      return <Lightbulb className={className} aria-hidden="true" />;
    case "cog":
      return <Cog className={className} aria-hidden="true" />;
    case "trophy":
      return <Trophy className={className} aria-hidden="true" />;
    case "dumbbell":
      return <Dumbbell className={className} aria-hidden="true" />;
  }
}
