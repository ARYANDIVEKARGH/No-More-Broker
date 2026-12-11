import { useEffect, useMemo, useRef, useState } from 'react';
import { SearchX } from 'lucide-react';
import type {
  ActiveTab,
  BhkType,
  InquiryFormInput,
  ListingType,
  PropertyFilters,
  PropertyInquiry,
  PropertyListing,
} from './types/property';
import { filterProperties } from './utils/brokerage';
import {
  loadInquiries,
  loadListings,
  loadShortlist,
  saveInquiries,
  saveListings,
  saveShortlist,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { FilterBar } from './components/FilterBar';
import { PropertyCard } from './components/PropertyCard';
import { OwnerConnectionModal } from './components/OwnerConnectionModal';
import { PostPropertyView } from './components/PostPropertyView';
import { OwnerDashboardView } from './components/OwnerDashboardView';
import { ShortlistedView } from './components/ShortlistedView';
import { Toast } from './components/Toast';

const DEFAULT_FILTERS: PropertyFilters = {
  listingType: 'all',
  bhk: 'all',
  furnishing: 'all',
  maxBudget: null,
  query: '',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('explore');
  const [listings, setListings] = useState<PropertyListing[]>(() => loadListings());
  const [shortlistedIds, setShortlistedIds] = useState<string[]>(() => loadShortlist());
  const [inquiries, setInquiries] = useState<PropertyInquiry[]>(() => loadInquiries());
  const [filters, setFilters] = useState<PropertyFilters>(DEFAULT_FILTERS);
  const [selectedProperty, setSelectedProperty] = useState<PropertyListing | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const feedRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Sync state changes to localStorage
  useEffect(() => {
    saveListings(listings);
  }, [listings]);

  useEffect(() => {
    saveShortlist(shortlistedIds);
  }, [shortlistedIds]);

  useEffect(() => {
    saveInquiries(inquiries);
  }, [inquiries]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 4200);
  };

  const filteredListings = useMemo(
    () => filterProperties(listings, filters),
    [listings, filters]
  );

  const userListings = useMemo(
    () => listings.filter((item) => item.isUserCreated),
    [listings]
  );

  const handleToggleShortlist = (propertyId: string) => {
    const target = listings.find((p) => p.id === propertyId);
    setShortlistedIds((prev) => {
      const exists = prev.includes(propertyId);
      if (exists) {
        if (target) showToast(`Removed "${target.title}" from Shortlisted.`);
        return prev.filter((id) => id !== propertyId);
      }
      if (target) showToast(`Saved "${target.title}" to Shortlisted.`);
      return [...prev, propertyId];
    });
  };

  const handleQuickSearch = (params: {
    query: string;
    listingType: ListingType;
    bhk: 'all' | BhkType;
  }) => {
    setFilters({
      ...DEFAULT_FILTERS,
      listingType: params.listingType,
      bhk: params.bhk,
      query: params.query,
    });
    setActiveTab('explore');
    window.setTimeout(() => {
      feedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleSubmitInquiry = (
    property: PropertyListing,
    input: InquiryFormInput
  ) => {
    const newInquiry: PropertyInquiry = {
      id: `inq-${Date.now()}`,
      propertyId: property.id,
      propertyTitle: property.title,
      propertyLocality: `${property.locality}, ${property.city}`,
      listingType: property.listingType,
      propertyPrice: property.price,
      ownerName: property.ownerName,
      senderName: input.senderName,
      moveInDate: input.moveInDate,
      message: input.message,
      submittedAt: new Date().toISOString(),
    };

    setInquiries((prev) => [newInquiry, ...prev]);
    showToast(`Direct inquiry sent to ${property.ownerName} with ₹0 brokerage.`);
  };

  const handleCreateListing = (newListing: PropertyListing) => {
    setListings((prev) => [newListing, ...prev]);
    setFilters(DEFAULT_FILTERS);
    setActiveTab('explore');
    showToast(`Published "${newListing.title}" directly to the live feed.`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteListing = (id: string) => {
    const target = listings.find((item) => item.id === id);
    setListings((prev) => prev.filter((item) => item.id !== id));
    setShortlistedIds((prev) => prev.filter((savedId) => savedId !== id));
    if (target) {
      showToast(`Deleted "${target.title}" from your listings.`);
    }
  };

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar
        activeTab={activeTab}
        shortlistedCount={shortlistedIds.length}
        inquiryCount={inquiries.length}
        onSelectTab={handleTabChange}
      />

      <main className="flex-1">
        {activeTab === 'explore' && (
          <>
            <HeroSection
              onQuickSearch={handleQuickSearch}
              totalVerifiedListings={listings.length}
            />

            <section
              ref={feedRef}
              id="discovery-feed"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-7"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                    Verified Direct-Owner Homes
                  </h2>
                  <p className="mt-1 text-sm sm:text-base text-slate-600">
                    Browse owner-listed apartments and studios with transparent deposits and zero commission.
                  </p>
                </div>
              </div>

              <FilterBar
                filters={filters}
                totalMatches={filteredListings.length}
                totalCount={listings.length}
                onChange={setFilters}
                onReset={() => setFilters(DEFAULT_FILTERS)}
              />

              {filteredListings.length === 0 ? (
                <div
                  data-testid="empty-filter-state"
                  className="bg-slate-50/70 border border-slate-200 rounded-xl p-10 sm:p-14 text-center"
                >
                  <SearchX className="w-9 h-9 text-slate-400 mx-auto" />
                  <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                    No matching properties found
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
                    Try widening your max budget, clearing the keyword search, or switching between Rent and Buy.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                    className="mt-6 px-5 py-2.5 bg-[#0f1d35] text-white text-sm font-semibold rounded-lg hover:bg-[#172a4a] transition-colors"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredListings.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      isShortlisted={shortlistedIds.includes(property.id)}
                      onToggleShortlist={handleToggleShortlist}
                      onConnectOwner={setSelectedProperty}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === 'shortlisted' && (
          <ShortlistedView
            properties={listings}
            shortlistedIds={shortlistedIds}
            onToggleShortlist={handleToggleShortlist}
            onConnectOwner={setSelectedProperty}
            onExplore={() => handleTabChange('explore')}
          />
        )}

        {activeTab === 'post' && (
          <PostPropertyView
            onCreateListing={handleCreateListing}
            onCancel={() => handleTabChange('explore')}
          />
        )}

        {activeTab === 'dashboard' && (
          <OwnerDashboardView
            userListings={userListings}
            inquiries={inquiries}
            onDeleteListing={handleDeleteListing}
            onNavigatePost={() => handleTabChange('post')}
            onNavigateExplore={() => handleTabChange('explore')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-slate-900">
              No More Broker
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>Direct Owner-to-Client Real Estate</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => handleTabChange('explore')}
              className="hover:text-slate-900 transition-colors"
            >
              Explore
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('post')}
              className="hover:text-slate-900 transition-colors"
            >
              Post Property
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('dashboard')}
              className="hover:text-slate-900 transition-colors"
            >
              Owner Dashboard
            </button>
          </div>
        </div>
      </footer>

      <OwnerConnectionModal
        property={selectedProperty}
        onClose={() => setSelectedProperty(null)}
        onSubmitInquiry={handleSubmitInquiry}
      />

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}
