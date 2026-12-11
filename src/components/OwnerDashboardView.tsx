import { Building2, Calendar, Mail, Plus, Trash2 } from 'lucide-react';
import type { PropertyInquiry, PropertyListing } from '../types/property';
import {
  calculateBrokerageSavings,
  formatCompactINR,
  formatINR,
} from '../utils/brokerage';
import { PropertyMedia } from './PropertyMedia';

interface OwnerDashboardViewProps {
  userListings: PropertyListing[];
  inquiries: PropertyInquiry[];
  onDeleteListing: (id: string) => void;
  onNavigatePost: () => void;
  onNavigateExplore: () => void;
}

export function OwnerDashboardView({
  userListings,
  inquiries,
  onDeleteListing,
  onNavigatePost,
  onNavigateExplore,
}: OwnerDashboardViewProps) {
  const totalBrokerageEliminated = userListings.reduce((sum, listing) => {
    return (
      sum +
      calculateBrokerageSavings(listing.listingType, listing.price, false).totalSaved
    );
  }, 0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Owner Dashboard
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Manage properties you have listed and review direct inquiries from prospective tenants and buyers.
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigatePost}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0f1d35] text-white text-sm font-semibold rounded-lg hover:bg-[#172a4a] transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Post New Property</span>
        </button>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-slate-200 py-6">
        <div>
          <div className="text-xs font-medium text-slate-500">My Active Listings</div>
          <div
            data-testid="dashboard-listings-count"
            className="mt-1 font-mono tabular-nums text-3xl font-bold text-slate-900"
          >
            {userListings.length}
          </div>
        </div>

        <div className="sm:border-l sm:border-slate-200 sm:pl-6">
          <div className="text-xs font-medium text-slate-500">
            Incoming Client Inquiries
          </div>
          <div
            data-testid="dashboard-inquiries-count"
            className="mt-1 font-mono tabular-nums text-3xl font-bold text-slate-900"
          >
            {inquiries.length}
          </div>
        </div>

        <div className="sm:border-l sm:border-slate-200 sm:pl-6">
          <div className="text-xs font-medium text-slate-500">
            Brokerage Saved by Your Listings
          </div>
          <div className="mt-1 font-mono tabular-nums text-3xl font-bold text-emerald-700">
            {totalBrokerageEliminated >= 100000
              ? formatCompactINR(totalBrokerageEliminated)
              : formatINR(totalBrokerageEliminated)}
          </div>
        </div>
      </div>

      {/* Section 1: My Posted Properties */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-slate-900">
            My Posted Properties
          </h2>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {userListings.length} {userListings.length === 1 ? 'listing' : 'listings'}
          </span>
        </div>

        {userListings.length === 0 ? (
          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-8 sm:p-10 text-center">
            <Building2 className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="mt-3 font-display text-base font-bold text-slate-900">
              You haven&apos;t posted a property yet
            </h3>
            <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
              Publish your apartment or house directly on No More Broker to connect with verified seekers without paying brokerage.
            </p>
            <button
              type="button"
              onClick={onNavigatePost}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-[#0f1d35] text-white text-sm font-semibold rounded-lg hover:bg-[#172a4a] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Post Your First Property</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3" data-testid="user-listings-list">
            {userListings.map((listing) => (
              <div
                key={listing.id}
                className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <div className="w-24 h-18 sm:w-28 sm:h-20 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                    <PropertyMedia property={listing} className="w-full h-full" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                      <span>{listing.listingType === 'rent' ? 'For Rent' : 'For Sale'}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span>₹0 Brokerage</span>
                    </div>

                    <h3 className="mt-0.5 font-display text-base font-bold text-slate-900 truncate">
                      {listing.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 truncate">
                      {listing.locality}, {listing.city} · {listing.bhk} ·{' '}
                      <span className="tabular-nums">
                        {listing.areaSqft.toLocaleString('en-IN')} sq.ft
                      </span>{' '}
                      · {listing.furnishing}
                    </p>

                    <div className="mt-1 font-mono tabular-nums text-sm font-bold text-slate-900">
                      {listing.listingType === 'rent'
                        ? `${formatINR(listing.price)}/mo`
                        : formatCompactINR(listing.price)}
                      {listing.listingType === 'rent' && (
                        <span className="ml-2 text-xs font-sans font-normal text-slate-500">
                          Deposit {formatCompactINR(listing.deposit)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    onClick={() => onDeleteListing(listing.id)}
                    aria-label={`Delete ${listing.title}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200/80 rounded-lg hover:bg-rose-100 transition-colors whitespace-nowrap"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Incoming Client Inquiries */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Incoming Client Inquiries
          </h2>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {inquiries.length} {inquiries.length === 1 ? 'inquiry' : 'inquiries'}
          </span>
        </div>

        {inquiries.length === 0 ? (
          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-8 sm:p-10 text-center">
            <Mail className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="mt-3 font-display text-base font-bold text-slate-900">
              No inquiries received yet
            </h3>
            <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
              When seekers click &ldquo;Connect with Owner&rdquo; and send an inquiry on any listing, their message and preferred move-in date appear here immediately.
            </p>
            <button
              type="button"
              onClick={onNavigateExplore}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-900 text-sm font-semibold rounded-lg hover:bg-slate-50 transition-colors"
            >
              Browse Live Properties
            </button>
          </div>
        ) : (
          <div
            data-testid="inquiries-list"
            className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden"
          >
            {inquiries.map((inquiry) => (
              <div key={inquiry.id} className="p-5 sm:p-6 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-display text-base font-bold text-slate-900">
                        {inquiry.senderName}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-xs font-medium text-emerald-700">
                        Direct Inquiry to {inquiry.ownerName}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      For <span className="font-semibold text-slate-800">{inquiry.propertyTitle}</span> ({inquiry.propertyLocality}) ·{' '}
                      <span className="font-mono tabular-nums">
                        {inquiry.listingType === 'rent'
                          ? `${formatINR(inquiry.propertyPrice)}/mo`
                          : formatCompactINR(inquiry.propertyPrice)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 shrink-0 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Move-in: {inquiry.moveInDate}</span>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-100 rounded-lg p-3.5">
                  {inquiry.message}
                </p>

                <div className="text-[11px] text-slate-400 tabular-nums">
                  Submitted{' '}
                  {new Date(inquiry.submittedAt).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
