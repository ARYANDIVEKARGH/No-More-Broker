import type {
  InquiryFormInput,
  ListingType,
  NewListingInput,
  PropertyFilters,
  PropertyListing,
} from '../types/property';

export interface BrokerageCalculation {
  listingType: ListingType;
  baseAmount: number;
  brokerFee: number;
  gstAmount: number;
  totalSaved: number;
  feeLabel: string;
}

/**
 * Standard Indian residential brokerage fees:
 * - Rent: 1 month's rent (100% of monthly rent) + 18% GST charged by agencies.
 * - Buy: 2% of total property sale price + 18% GST.
 * Users save 100% of this fee by dealing directly with verified owners.
 */
export function calculateBrokerageSavings(
  listingType: ListingType,
  rawAmount: number,
  includeGst = false
): BrokerageCalculation {
  const baseAmount = Number.isFinite(rawAmount) && rawAmount > 0 ? Math.round(rawAmount) : 0;

  const brokerFee =
    listingType === 'rent' ? baseAmount : Math.round(baseAmount * 0.02);

  const gstAmount = includeGst ? Math.round(brokerFee * 0.18) : 0;
  const totalSaved = brokerFee + gstAmount;

  return {
    listingType,
    baseAmount,
    brokerFee,
    gstAmount,
    totalSaved,
    feeLabel: listingType === 'rent' ? '1 Month Rent Brokerage' : '2% Standard Sale Brokerage',
  };
}

/**
 * Formats an INR integer with Indian comma placement (e.g. ₹1,45,000).
 */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return '₹0';
  }
  const rounded = Math.round(amount);
  return `₹${rounded.toLocaleString('en-IN')}`;
}

/**
 * Formats large Indian real estate prices cleanly (e.g. ₹1.85 Cr, ₹78.5 L, ₹42,000).
 */
export function formatCompactINR(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return '₹0';
  }
  if (amount >= 10000000) {
    const crores = amount / 10000000;
    return `₹${crores.toFixed(crores >= 10 ? 1 : 2).replace(/\.00$/, '')} Cr`;
  }
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${lakhs.toFixed(lakhs >= 10 ? 1 : 2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')} L`;
  }
  return formatINR(amount);
}

/**
 * Masks a phone number while keeping country code / prefix and last 2 digits visible.
 */
export function maskPhone(phone: string): string {
  const trimmed = phone.trim();
  if (trimmed.length <= 4) {
    return '•••• ••••';
  }
  const visiblePrefix = trimmed.slice(0, Math.min(6, trimmed.length - 4));
  const visibleSuffix = trimmed.slice(-2);
  return `${visiblePrefix} ••••• ${visibleSuffix}`;
}

/**
 * Masks an email address while preserving initial characters and domain suffix.
 */
export function maskEmail(email: string): string {
  const parts = email.trim().split('@');
  if (parts.length !== 2) {
    return '••••@••••.com';
  }
  const [local, domain] = parts;
  const visibleLocal = local.slice(0, Math.min(2, local.length));
  const domainParts = domain.split('.');
  const tld = domainParts.length > 1 ? `.${domainParts[domainParts.length - 1]}` : '';
  return `${visibleLocal}••••@••••${tld}`;
}

/**
 * Pure client-side property filter supporting Rent/Buy, BHK, Furnishing, Max Budget, and keyword search.
 */
export function filterProperties(
  properties: PropertyListing[],
  filters: PropertyFilters
): PropertyListing[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  return properties.filter((property) => {
    if (filters.listingType !== 'all' && property.listingType !== filters.listingType) {
      return false;
    }

    if (filters.bhk !== 'all' && property.bhk !== filters.bhk) {
      return false;
    }

    if (filters.furnishing !== 'all' && property.furnishing !== filters.furnishing) {
      return false;
    }

    if (filters.maxBudget !== null && property.price > filters.maxBudget) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const searchable = [
        property.title,
        property.locality,
        property.city,
        property.bhk,
        property.furnishing,
        property.ownerName,
        ...property.amenities,
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function validateInquiryForm(input: InquiryFormInput): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.senderName.trim() || input.senderName.trim().length < 2) {
    errors.senderName = 'Please enter your full name (at least 2 characters).';
  }

  if (!input.moveInDate.trim()) {
    errors.moveInDate = 'Please select your preferred move-in date.';
  }

  if (!input.message.trim() || input.message.trim().length < 10) {
    errors.message = 'Please include a brief note for the owner (at least 10 characters).';
  }

  return errors;
}

export function validateListingForm(input: NewListingInput): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.title.trim() || input.title.trim().length < 6) {
    errors.title = 'Enter a descriptive property title (at least 6 characters).';
  }

  const priceNum = Number(input.price);
  if (!input.price.trim() || !Number.isFinite(priceNum) || priceNum <= 0) {
    errors.price =
      input.listingType === 'rent'
        ? 'Enter a valid monthly rent in INR.'
        : 'Enter a valid sale price in INR.';
  } else if (input.listingType === 'rent' && priceNum < 3000) {
    errors.price = 'Monthly rent should be at least ₹3,000.';
  } else if (input.listingType === 'buy' && priceNum < 500000) {
    errors.price = 'Sale price should be at least ₹5,00,000.';
  }

  if (input.listingType === 'rent') {
    const depositNum = Number(input.deposit);
    if (input.deposit.trim() === '' || !Number.isFinite(depositNum) || depositNum < 0) {
      errors.deposit = 'Enter a valid security deposit (0 or higher).';
    }
  }

  const areaNum = Number(input.areaSqft);
  if (!input.areaSqft.trim() || !Number.isFinite(areaNum) || areaNum < 150) {
    errors.areaSqft = 'Enter a valid carpet/built-up area (minimum 150 sq.ft).';
  }

  if (!input.locality.trim() || input.locality.trim().length < 2) {
    errors.locality = 'Enter the neighborhood or locality name.';
  }

  if (!input.city.trim() || input.city.trim().length < 2) {
    errors.city = 'Enter the city name.';
  }

  if (!input.ownerName.trim() || input.ownerName.trim().length < 2) {
    errors.ownerName = 'Enter the property owner name.';
  }

  const phoneDigits = input.ownerPhone.replace(/\D/g, '');
  if (phoneDigits.length < 10) {
    errors.ownerPhone = 'Enter a valid 10-digit contact phone number.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(input.ownerEmail.trim())) {
    errors.ownerEmail = 'Enter a valid email address.';
  }

  if (input.imageUrl.trim()) {
    try {
      const parsed = new URL(input.imageUrl.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.imageUrl = 'Image URL must start with http:// or https://';
      }
    } catch {
      errors.imageUrl = 'Enter a valid image URL or leave blank for the default visual.';
    }
  }

  return errors;
}

export function getBudgetSliderBounds(listingType: 'all' | ListingType): {
  min: number;
  max: number;
  step: number;
} {
  if (listingType === 'rent') {
    return { min: 15000, max: 120000, step: 5000 };
  }
  if (listingType === 'buy') {
    return { min: 4000000, max: 45000000, step: 500000 };
  }
  return { min: 0, max: 45000000, step: 500000 };
}
