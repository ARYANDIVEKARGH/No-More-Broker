import type { PropertyInquiry, PropertyListing } from '../types/property';
import { SEED_PROPERTIES } from '../data/seedProperties';

const STORAGE_KEYS = {
  LISTINGS: 'nmb_listings_v1',
  SHORTLIST: 'nmb_shortlist_v1',
  INQUIRIES: 'nmb_inquiries_v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or private-browsing storage restrictions gracefully.
  }
}

export function loadListings(): PropertyListing[] {
  const stored = safeRead<PropertyListing[] | null>(STORAGE_KEYS.LISTINGS, null);
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    return SEED_PROPERTIES;
  }
  return stored;
}

export function saveListings(listings: PropertyListing[]): void {
  safeWrite(STORAGE_KEYS.LISTINGS, listings);
}

export function loadShortlist(): string[] {
  const stored = safeRead<string[]>(STORAGE_KEYS.SHORTLIST, []);
  return Array.isArray(stored) ? stored : [];
}

export function saveShortlist(ids: string[]): void {
  safeWrite(STORAGE_KEYS.SHORTLIST, ids);
}

export function loadInquiries(): PropertyInquiry[] {
  const stored = safeRead<PropertyInquiry[]>(STORAGE_KEYS.INQUIRIES, []);
  return Array.isArray(stored) ? stored : [];
}

export function saveInquiries(inquiries: PropertyInquiry[]): void {
  safeWrite(STORAGE_KEYS.INQUIRIES, inquiries);
}
