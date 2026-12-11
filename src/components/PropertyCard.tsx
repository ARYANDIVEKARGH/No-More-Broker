import { Heart, MapPin, ShieldCheck } from 'lucide-react';
import type { PropertyListing } from '../types/property';
import {
  calculateBrokerageSavings,
  formatCompactINR,
  formatINR,
} from '../utils/brokerage';
import { PropertyMedia } from './PropertyMedia';

interface PropertyCardProps {
  property: PropertyListing;
  isShortlisted: boolean;
  onToggleShortlist: (id: string) => void;
  onConnectOwner: (property: PropertyListing) => void;
}

export function PropertyCard({
  property,
  isShortlisted,
  onToggleShortlist,
  onConnectOwner,
}: PropertyCardProps) {
  const brokerageSaved = calculateBrokerageSavings(
    property.listingType,
    property.price,
    false
  );

  return (
    <article
      data-testid="property-card"
      className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-colors hover:border-slate-300"
    >
      {/* 4:3 Media Frame */}
      <div className="relative aspect-[4/3] w-full bg-slate-100">
        <PropertyMedia property={property} className="w-full h-full" />

        {/* Subtle bottom scrim strictly for contrast on listing type label */}
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/65 via-slate-950/20 to-transparent pointer-events-none" />

        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs font-semibold text-white">
          <span>{property.listingType === 'rent' ? 'For Rent' : 'For Sale'}</span>
          <span className="font-mono tabular-nums">
            Save {formatCompactINR(brokerageSaved.totalSaved)}
          </span>
        </div>

        {/* Shortlist Heart Button */}
        <button
          type="button"
          onClick={() => onToggleShortlist(property.id)}
          aria-pressed={isShortlisted}
          aria-label={
            isShortlisted
              ? `Remove ${property.title} from shortlist`
              : `Shortlist ${property.title}`
          }
          className={`absolute top-3 right-3 w-10 h-10 rounded-lg inline-flex items-center justify-center border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
            isShortlisted
              ? 'bg-rose-600 border-rose-600 text-white hover:bg-rose-700'
              : 'bg-white/95 border-slate-200/80 text-slate-700 hover:text-rose-600 hover:bg-white'
          }`}
        >
          <Heart
            className="w-4 h-4"
            fill={isShortlisted ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Clean inline verification & zero brokerage markers (no pill sandwich) */}
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-700 mb-2">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Verified Owner</span>
            </span>
            <span className="font-mono tabular-nums text-emerald-800">
              ₹0 Brokerage
            </span>
          </div>

          {/* Primary Title */}
          <h3 className="font-display text-base font-bold text-slate-900 leading-snug line-clamp-2">
            {property.title}
          </h3>

          {/* Location */}
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600 truncate">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {property.locality}, {property.city}
            </span>
          </p>

          {/* Price & Deposit */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-baseline justify-between gap-2">
            <div>
              <span className="font-mono tabular-nums text-xl font-bold text-slate-900">
                {property.listingType === 'rent'
                  ? formatINR(property.price)
                  : formatCompactINR(property.price)}
              </span>
              {property.listingType === 'rent' && (
                <span className="text-xs text-slate-500 ml-1">/month</span>
              )}
            </div>
            <span className="text-xs text-slate-500 tabular-nums text-right">
              {property.listingType === 'rent'
                ? `Deposit ${formatCompactINR(property.deposit)}`
                : `${formatINR(Math.round(property.price / property.areaSqft))}/sq.ft`}
            </span>
          </div>

          {/* Unboxed key specs separated with typographic middle dots */}
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-600">
            <span className="text-slate-900 font-semibold">{property.bhk}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="tabular-nums">
              {property.areaSqft.toLocaleString('en-IN')} sq.ft
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>{property.furnishing}</span>
          </div>
        </div>

        {/* Footer Action */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] text-slate-500">Listed by</div>
            <div className="text-xs font-semibold text-slate-800 truncate">
              {property.ownerName}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onConnectOwner(property)}
            className="px-4 py-2.5 bg-[#0f1d35] text-white text-xs sm:text-sm font-semibold rounded-lg hover:bg-[#172a4a] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            Connect with Owner
          </button>
        </div>
      </div>
    </article>
  );
}
