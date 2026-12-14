export type CategoryId =
  | "material-handling"
  | "lights-lighting"
  | "industrial-machine"
  | "sports-entertainment"
  | "gym-equipments";

export type CategoryIconName =
  | "forklift"
  | "lightbulb"
  | "cog"
  | "trophy"
  | "dumbbell";

export interface SubcategoryGroup {
  title: string;
  items: readonly string[];
}

export interface CategoryItem {
  id: CategoryId;
  name: string;
  shortLabel: string;
  b2bLabel: string;
  description: string;
  icon: CategoryIconName;
  accentClass: string;
  subcategoryGroups: readonly SubcategoryGroup[];
}

export interface LanguageOption {
  code: string;
  label: string;
}

export interface CurrencyOption {
  code: string;
  symbol: string;
  label: string;
}

export interface RegionPreferences {
  countryCode: string;
  countryName: string;
  language: string;
  currency: string;
}

export interface CartItem {
  id: string;
  title: string;
  quantity: number;
  unitPrice: number;
}

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: readonly FooterLink[];
}

export interface FeaturedEquipmentListing {
  id: string;
  title: string;
  categoryId: CategoryId;
  categoryLabel: string;
  subcategory: string;
  specs: string;
  moq: string;
  priceRange: string;
  leadTime: string;
  icon: CategoryIconName;
}

export interface ProcurementStep {
  step: string;
  title: string;
  description: string;
}

export interface B2BBuyerSegment {
  title: string;
  equipmentFocus: string;
  benefit: string;
}
