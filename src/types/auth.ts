export type BuyerBusinessType =
  | "MANUFACTURER"
  | "WHOLESALER"
  | "RETAILER"
  | "CONTRACTOR"
  | "INSTITUTION"
  | "INDIVIDUAL";

export type BuyerVerificationStatus = "UNVERIFIED" | "PENDING" | "VERIFIED";

export interface BuyerProfileSummary {
  companyName: string | null;
  businessType: BuyerBusinessType;
  gstNumber: string | null;
  taxId: string | null;
  verificationStatus: BuyerVerificationStatus;
  interestedCategories: readonly string[];
}

export interface BuyerSession {
  id: string;
  email: string;
  phone: string | null;
  fullName: string | null;
  avatarUrl: string | null;
  role: "BUYER" | "SOURCING_DESK" | "ADMIN";
  onboardingCompleted: boolean;
  preferredLanguage: string;
  preferredCurrency: string;
  countryCode: string;
  buyerProfile: BuyerProfileSummary | null;
}

export const BUSINESS_TYPE_OPTIONS: ReadonlyArray<{
  value: BuyerBusinessType;
  label: string;
}> = [
  { value: "MANUFACTURER", label: "Manufacturer / Factory" },
  { value: "WHOLESALER", label: "Wholesaler / Distributor" },
  { value: "RETAILER", label: "Retailer / Dealer" },
  { value: "CONTRACTOR", label: "Contractor / EPC" },
  { value: "INSTITUTION", label: "Institution / Gym / Commercial Facility" },
  { value: "INDIVIDUAL", label: "Individual / Sole Proprietor" },
];
