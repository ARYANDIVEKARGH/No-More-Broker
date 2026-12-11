export type ListingType = 'rent' | 'buy';

export type BhkType = 'Studio' | '1 BHK' | '2 BHK' | '3 BHK';

export type FurnishingStatus = 'Fully Furnished' | 'Semi-Furnished' | 'Unfurnished';

export type ActiveTab = 'explore' | 'shortlisted' | 'post' | 'dashboard';

export type BlueprintVariant = 'studio-hsr' | 'two-bhk-jubilee' | 'custom-default';

export interface PropertyListing {
  id: string;
  title: string;
  listingType: ListingType;
  price: number; // Monthly rent in INR (for rent) or Total sale price in INR (for buy)
  deposit: number; // Security deposit in INR (0 for buy)
  bhk: BhkType;
  areaSqft: number;
  locality: string;
  city: string;
  furnishing: FurnishingStatus;
  amenities: string[];
  imageUrl: string;
  blueprintVariant?: BlueprintVariant;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  ownerVerified: boolean;
  postedAt: string; // ISO date string
  isUserCreated?: boolean;
  availableFrom: string;
  floorInfo?: string;
}

export interface PropertyInquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocality: string;
  listingType: ListingType;
  propertyPrice: number;
  ownerName: string;
  senderName: string;
  moveInDate: string;
  message: string;
  submittedAt: string; // ISO date string
}

export interface PropertyFilters {
  listingType: 'all' | ListingType;
  bhk: 'all' | BhkType;
  furnishing: 'all' | FurnishingStatus;
  maxBudget: number | null;
  query: string;
}

export interface NewListingInput {
  title: string;
  listingType: ListingType;
  price: string;
  deposit: string;
  bhk: BhkType;
  areaSqft: string;
  locality: string;
  city: string;
  furnishing: FurnishingStatus;
  amenities: string[];
  imageUrl: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
}

export interface InquiryFormInput {
  senderName: string;
  moveInDate: string;
  message: string;
}
