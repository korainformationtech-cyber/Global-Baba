import type {
  B2BBuyerSegment,
  CategoryId,
  CategoryItem,
  CurrencyOption,
  FeaturedEquipmentListing,
  FooterColumn,
  LanguageOption,
  ProcurementStep,
  RegionPreferences,
} from "@/types/shell";

export const CATEGORIES: readonly CategoryItem[] = [
  {
    id: "material-handling",
    name: "Material Handling",
    shortLabel: "Material Handling",
    b2bLabel: "Material Handling & Warehouse Equipment",
    description:
      "Pallet jacks, stackers, warehouse shelving, hoists, and ergonomic lifting equipment.",
    icon: "forklift",
    accentClass:
      "bg-red-50 text-red-600 border-red-100 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/25",
    subcategoryGroups: [
      {
        title: "Pallet & Fork Trucks",
        items: [
          "Pallet jacks",
          "Electric pallet trucks",
          "Scissor lift pallet jacks",
          "Walkie stackers",
          "Counterbalance stackers",
        ],
      },
      {
        title: "Warehouse Shelving & Racking",
        items: [
          "Warehouse shelving",
          "Selective pallet racking",
          "Cantilever steel racks",
          "Mezzanine floor systems",
          "Heavy-duty bin shelving",
        ],
      },
      {
        title: "Hoists & Overhead Lifting",
        items: [
          "Hoists",
          "Electric chain hoists",
          "Wire rope hoists",
          "Gantry cranes",
          "Jib crane assemblies",
        ],
      },
      {
        title: "Ergonomic Lifting & Docks",
        items: [
          "Ergonomic lifting equipment",
          "Hydraulic scissor lift tables",
          "Drum lifters & tilters",
          "Vacuum tube lifters",
          "Dock levelers",
        ],
      },
      {
        title: "Conveyors & Sortation",
        items: [
          "Stackers",
          "Gravity roller conveyors",
          "Belt conveyor systems",
          "Modular sortation lines",
          "Ball transfer tables",
        ],
      },
      {
        title: "Warehouse Carts & Containers",
        items: [
          "Platform hand trucks",
          "Foldable wire mesh cages",
          "Steel roll containers",
          "Plastic turnover crates",
        ],
      },
    ],
  },
  {
    id: "lights-lighting",
    name: "Lights & Lighting",
    shortLabel: "Lights & Lighting",
    b2bLabel: "Commercial Lights & Lighting",
    description:
      "Commercial LED fixtures, high-bay industrial lamps, floodlights, and architectural lighting.",
    icon: "lightbulb",
    accentClass:
      "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/25",
    subcategoryGroups: [
      {
        title: "Commercial Indoor Lighting",
        items: [
          "Commercial LED fixtures",
          "LED panel troffers",
          "Linear suspended lights",
          "Recessed downlights",
          "Track spotlight systems",
        ],
      },
      {
        title: "Industrial & Warehouse Lamps",
        items: [
          "High-bay industrial lamps",
          "UFO LED high bays",
          "Tri-proof vapor tight lights",
          "Explosion-proof fixtures",
          "Canopy & aisle luminaires",
        ],
      },
      {
        title: "Outdoor & Flood Lighting",
        items: [
          "Floodlights",
          "LED street & area lights",
          "Stadium & mast floodlights",
          "Solar roadway luminaires",
          "Wall pack security lights",
        ],
      },
      {
        title: "Architectural & Facade",
        items: [
          "Architectural lighting",
          "LED linear wall washers",
          "Bollard & pathway lights",
          "Landscape inground uplights",
          "Cove & strip profiles",
        ],
      },
      {
        title: "Emergency & Exit Signage",
        items: [
          "Battery backup exit signs",
          "Emergency twin-head lights",
          "Photoluminescent markers",
          "Hazard strobe beacons",
        ],
      },
      {
        title: "Smart Controls & Drivers",
        items: [
          "DALI & 0-10V dimming drivers",
          "Occupancy motion sensors",
          "Industrial surge protectors",
          "Smart daylight harvesters",
        ],
      },
    ],
  },
  {
    id: "industrial-machine",
    name: "Industrial Machine",
    shortLabel: "Industrial Machine",
    b2bLabel: "Industrial Machinery & CNC",
    description:
      "Precision CNC units, packaging machinery, compressors, and heavy workshop systems.",
    icon: "cog",
    accentClass:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    subcategoryGroups: [
      {
        title: "CNC & Metal Cutting",
        items: [
          "Precision CNC units",
          "3-axis & 5-axis machining centers",
          "CNC turning lathes",
          "Fiber laser cutting machines",
          "Wire EDM systems",
        ],
      },
      {
        title: "Packaging & Filling Lines",
        items: [
          "Packaging machinery",
          "Carton sealing machines",
          "Form-fill-seal baggers",
          "Pallet stretch wrappers",
          "Automated shrink tunnels",
        ],
      },
      {
        title: "Air Compressors & Pneumatics",
        items: [
          "Compressors",
          "Rotary screw air compressors",
          "Reciprocating piston units",
          "Refrigerated air dryers",
          "Air receiver pressure tanks",
        ],
      },
      {
        title: "Heavy Workshop Systems",
        items: [
          "Heavy workshop systems",
          "Hydraulic press brakes",
          "Plate shearing machines",
          "MIG & TIG industrial welders",
          "Radial arm drills",
        ],
      },
      {
        title: "Material Forming & Molding",
        items: [
          "Injection molding machines",
          "Blow molding lines",
          "Sheet metal rolling mills",
          "Hydraulic stamping presses",
        ],
      },
      {
        title: "Factory Automation & Tooling",
        items: [
          "Robotic pick-and-place arms",
          "Industrial chillers",
          "CNC carbide tooling kits",
          "Dust & fume extractors",
        ],
      },
    ],
  },
  {
    id: "sports-entertainment",
    name: "Sports & Entertainment",
    shortLabel: "Sports & Entertainment",
    b2bLabel: "Sports & Entertainment Gear",
    description:
      "Outdoor court gear, team sports essentials, recreation tables, and leisure equipment.",
    icon: "trophy",
    accentClass:
      "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/25",
    subcategoryGroups: [
      {
        title: "Court & Stadium Infrastructure",
        items: [
          "Outdoor court gear",
          "Portable basketball hoops",
          "Tennis & pickleball net posts",
          "Modular interlocking court tiles",
          "Arena perimeter padding",
        ],
      },
      {
        title: "Team Sports Equipment",
        items: [
          "Team sports essentials",
          "Competition soccer goals",
          "Training agility & hurdle kits",
          "Ball inflation & storage carts",
          "Scoreboard & timer consoles",
        ],
      },
      {
        title: "Recreation & Game Tables",
        items: [
          "Recreation tables",
          "Tournament table tennis tables",
          "Commercial air hockey tables",
          "Slate billiard & pool tables",
          "Heavy-duty foosball tables",
        ],
      },
      {
        title: "Outdoor Leisure & Turf",
        items: [
          "Leisure equipment",
          "Park fitness station units",
          "Artificial sports turf rolls",
          "Spectator aluminum bleachers",
          "Shade canopy shelters",
        ],
      },
      {
        title: "Racket & Court Sports",
        items: [
          "Badminton post & mat sets",
          "Squash court glass walls",
          "Padel court enclosures",
          "Ball throwing machines",
        ],
      },
      {
        title: "Event & Venue Gear",
        items: [
          "Crowd control barriers",
          "Portable stage decks",
          "Locker room benching",
          "Stadium seating shells",
        ],
      },
    ],
  },
  {
    id: "gym-equipments",
    name: "Gym & Fitness Equipment",
    shortLabel: "Gym & Fitness Equipment",
    b2bLabel: "Commercial Gym & Fitness Equipment",
    description:
      "Commercial strength racks, free weights, cardio treadmills, and studio conditioning rigs.",
    icon: "dumbbell",
    accentClass:
      "bg-sky-50 text-sky-600 border-sky-100 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/25",
    subcategoryGroups: [
      {
        title: "Strength Racks & Machines",
        items: [
          "Commercial strength racks",
          "Half & full power cages",
          "Smith machine systems",
          "Pin-loaded selectorized machines",
          "Plate-loaded leverage presses",
        ],
      },
      {
        title: "Free Weights & Bars",
        items: [
          "Free weights",
          "Urethane commercial dumbbells",
          "Calibrated Olympic barbells",
          "Competition bumper plates",
          "Cast iron kettlebells",
        ],
      },
      {
        title: "Cardio & Endurance",
        items: [
          "Cardio treadmills",
          "Motorized commercial treadmills",
          "Curved non-motorized runners",
          "Magnetic spin & upright bikes",
          "Air resistance rowers",
        ],
      },
      {
        title: "Studio & Functional Rigs",
        items: [
          "Studio conditioning rigs",
          "Modular wall-mount cross rigs",
          "Battle ropes & sled tracks",
          "Plyometric jump boxes",
          "Suspension trainer frames",
        ],
      },
      {
        title: "Benches & Cable Stations",
        items: [
          "Adjustable FID utility benches",
          "Dual adjustable pulley towers",
          "Cable crossover stations",
          "Preacher & core benches",
        ],
      },
      {
        title: "Gym Flooring & Storage",
        items: [
          "High-density rubber floor tiles",
          "Sprint turf lanes",
          "Tiered dumbbell & plate racks",
          "Commercial locker systems",
        ],
      },
    ],
  },
] as const;

/**
 * Returns every unique subcategory label from a category's structured groups.
 */
export function getAllCategorySubcategories(category: CategoryItem): string[] {
  const seen = new Set<string>();
  const items: string[] = [];

  for (const group of category.subcategoryGroups) {
    for (const item of group.items) {
      const normalized = item.toLowerCase();
      if (!seen.has(normalized)) {
        seen.add(normalized);
        items.push(item);
      }
    }
  }

  return items;
}

/**
 * Resolves a category record by URL slug (`CategoryId`).
 */
export function getCategoryBySlug(slug: string): CategoryItem | undefined {
  return CATEGORIES.find((category) => category.id === (slug as CategoryId));
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi (हिन्दी)" },
  { code: "es", label: "Spanish (Español)" },
  { code: "fr", label: "French (Français)" },
  { code: "de", label: "German (Deutsch)" },
  { code: "ja", label: "Japanese (日本語)" },
] as const;

export const CURRENCY_OPTIONS: readonly CurrencyOption[] = [
  { code: "INR", symbol: "₹", label: "INR - Indian Rupee" },
  { code: "USD", symbol: "$", label: "USD - US Dollar" },
  { code: "EUR", symbol: "€", label: "EUR - Euro" },
  { code: "GBP", symbol: "£", label: "GBP - British Pound" },
  { code: "AED", symbol: "د.إ", label: "AED - UAE Dirham" },
] as const;

export const DEFAULT_PREFERENCES: RegionPreferences = {
  countryCode: "IN",
  countryName: "India",
  language: "en",
  currency: "INR",
};

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    title: "About Globalbaba",
    links: [
      { label: "Our Company", href: "#about" },
      { label: "Quality Standards", href: "#quality" },
      { label: "Sustainability", href: "#sustainability" },
      { label: "Careers", href: "#careers" },
    ],
  },
  {
    title: "Categories",
    links: [
      { label: "Material Handling", href: "/categories/material-handling" },
      { label: "Lights & Lighting", href: "/categories/lights-lighting" },
      { label: "Industrial Machine", href: "/categories/industrial-machine" },
      {
        label: "Sports & Entertainment",
        href: "/categories/sports-entertainment",
      },
      { label: "Gym & Fitness Equipment", href: "/categories/gym-equipments" },
    ],
  },
  {
    title: "Buyer Protection",
    links: [
      { label: "Secure Checkout", href: "#checkout" },
      { label: "Order Tracking", href: "#tracking" },
      { label: "Delivery & Logistics", href: "#logistics" },
      { label: "Warranty & Returns", href: "#returns" },
      { label: "Compliance Policies", href: "#policies" },
    ],
  },
  {
    title: "Help Center",
    links: [
      { label: "Customer Support", href: "#support" },
      { label: "Shipping to India (IN)", href: "#shipping-in" },
      { label: "Account & Sign in", href: "#account" },
      { label: "Report an Issue", href: "#report" },
    ],
  },
] as const;

export const FEATURED_B2B_LISTINGS: readonly FeaturedEquipmentListing[] = [
  {
    id: "b2b-walkie-stackers",
    title: "Walkie Stackers",
    categoryId: "material-handling",
    categoryLabel: "Material Handling & Warehouse Equipment",
    subcategory: "Walkie stackers",
    specs: "1,500 kg load · 3.0 m lift height · Heavy-duty steel mast",
    moq: "MOQ: 2 Units",
    priceRange: "₹68,000 – ₹92,000 / unit",
    leadTime: "7–10 days",
    icon: "forklift",
  },
  {
    id: "b2b-ufo-high-bays",
    title: "UFO LED High Bays",
    categoryId: "lights-lighting",
    categoryLabel: "Commercial Lights & Lighting",
    subcategory: "UFO LED high bays",
    specs: "21,000 lm · IP65 aluminum housing · 5-year warranty",
    moq: "MOQ: 25 Fixtures",
    priceRange: "₹3,400 – ₹4,600 / unit",
    leadTime: "4–7 days",
    icon: "lightbulb",
  },
  {
    id: "b2b-machining-centers",
    title: "3-Axis & 5-Axis Machining Centers",
    categoryId: "industrial-machine",
    categoryLabel: "Industrial Machinery & CNC",
    subcategory: "3-axis & 5-axis machining centers",
    specs: "800×500 mm table · 10,000 RPM spindle · Auto tool changer",
    moq: "MOQ: 1 Machine",
    priceRange: "Quote on Specs",
    leadTime: "21–30 days",
    icon: "cog",
  },
  {
    id: "b2b-pallet-racking",
    title: "Selective Pallet Racking",
    categoryId: "material-handling",
    categoryLabel: "Material Handling & Warehouse Equipment",
    subcategory: "Selective pallet racking",
    specs: "2,000 kg / level · Powder-coated upright frames",
    moq: "MOQ: 10 Bays",
    priceRange: "₹14,500 – ₹19,000 / bay",
    leadTime: "10–14 days",
    icon: "forklift",
  },
  {
    id: "b2b-cable-crossover",
    title: "Cable Crossover Stations",
    categoryId: "gym-equipments",
    categoryLabel: "Commercial Gym & Fitness Equipment",
    subcategory: "Cable crossover stations",
    specs: "11-gauge steel · Dual 100 kg stacks · Commercial upholstery",
    moq: "MOQ: 1 System",
    priceRange: "₹1,45,000 – ₹2,10,000 / set",
    leadTime: "10–15 days",
    icon: "dumbbell",
  },
  {
    id: "b2b-sports-turf",
    title: "Artificial Sports Turf Rolls",
    categoryId: "sports-entertainment",
    categoryLabel: "Sports & Entertainment Gear",
    subcategory: "Artificial sports turf rolls",
    specs: "50 mm monofilament · UV-stabilized · Commercial grade",
    moq: "MOQ: 500 sq.m",
    priceRange: "₹850 – ₹1,250 / sq.m",
    leadTime: "12–18 days",
    icon: "trophy",
  },
] as const;

export const PROCUREMENT_STEPS: readonly ProcurementStep[] = [
  {
    step: "01",
    title: "Submit Your Requirement (RFQ)",
    description:
      "Share equipment specs, target quantity (MOQ), and delivery location once — no need to chase dozens of unverified sellers.",
  },
  {
    step: "02",
    title: "Sourcing Desk & Managed QC",
    description:
      "Our B2B Sourcing Desk shortlists vetted manufacturers, verifies technical compliance, and performs Managed QC checks.",
  },
  {
    step: "03",
    title: "Compare Quotes & Order with GST",
    description:
      "Review curated quote options side-by-side in under 4 hours and place bulk orders with GST-compliant B2B invoicing.",
  },
] as const;

export const B2B_BUYER_SEGMENTS: readonly B2BBuyerSegment[] = [
  {
    title: "Factories & Manufacturers",
    equipmentFocus:
      "Precision CNC units, rotary screw air compressors, gantry cranes",
    benefit: "Verified technical specs & factory dispatch timelines",
  },
  {
    title: "Warehouses & 3PL Hubs",
    equipmentFocus:
      "Walkie stackers, selective pallet racking, UFO LED high bays",
    benefit: "Bulk MOQ pricing & pan-India commercial logistics",
  },
  {
    title: "EPC & Infra Contractors",
    equipmentFocus:
      "Stadium & mast floodlights, electric chain hoists, plate shearing machines",
    benefit: "GST tax invoices & consolidated project billing",
  },
  {
    title: "Commercial Gyms & Clubs",
    equipmentFocus:
      "Commercial strength racks, motorized commercial treadmills, artificial sports turf rolls",
    benefit: "Turnkey facility packages with Managed QC assurance",
  },
] as const;
