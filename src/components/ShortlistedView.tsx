import { Heart } from 'lucide-react';
import type { PropertyListing } from '../types/property';
import {
  calculateBrokerageSavings,
  formatCompactINR,
  formatINR,
} from '../utils/brokerage';
import { PropertyCard } from './PropertyCard';

interface ShortlistedViewProps {
  properties: PropertyListing[];
  shortlistedIds: string[];
  onToggleShortlist: (id: string) => void;
  onConnectOwner: (property: PropertyListing) => void;
  onExplore: () => void;
}

export function ShortlistedView({
  properties,
  shortlistedIds,
  onToggleShortlist,
  onConnectOwner,
  onExplore,
}: ShortlistedViewProps) {
  const shortlistedProperties = properties.filter((p) =>
    shortlistedIds.includes(p.id)
  );

  const combinedSavings = shortlistedProperties.reduce((total, prop) => {
    return (
      total +
      calculateBrokerageSavings(prop.listingType, prop.price, false).totalSaved
    );
  }, 0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Shortlisted Homes
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Compare your saved direct-owner properties and connect whenever you are ready to schedule a visit.
          </p>
        </div>

        {shortlistedProperties.length > 0 && (
          <div className="text-left sm:text-right">
            <div className="text-xs font-medium text-slate-500">
              Combined Brokerage Saved
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold text-emerald-700">
              {combinedSavings >= 100000
                ? formatCompactINR(combinedSavings)
                : formatINR(combinedSavings)}
            </div>
          </div>
        )}
      </div>

      {shortlistedProperties.length === 0 ? (
        <div className="mt-10 bg-slate-50/70 border border-slate-200 rounded-xl p-10 sm:p-14 text-center">
          <Heart className="w-9 h-9 text-slate-400 mx-auto" />
          <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
            No properties shortlisted yet
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            Tap the heart icon on any listing in the Explore feed to save it here for quick comparison.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="mt-6 px-5 py-2.5 bg-[#0f1d35] text-white text-sm font-semibold rounded-lg hover:bg-[#172a4a] transition-colors"
          >
            Explore Verified Homes
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shortlistedProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              isShortlisted={true}
              onToggleShortlist={onToggleShortlist}
              onConnectOwner={onConnectOwner}
            />
          ))}
        </div>
      )}
    </section>
  );
}
