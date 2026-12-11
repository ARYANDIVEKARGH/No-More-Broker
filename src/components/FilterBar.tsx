import { RotateCcw, Search } from 'lucide-react';
import type {
  BhkType,
  FurnishingStatus,
  ListingType,
  PropertyFilters,
} from '../types/property';
import { formatCompactINR, getBudgetSliderBounds } from '../utils/brokerage';

interface FilterBarProps {
  filters: PropertyFilters;
  totalMatches: number;
  totalCount: number;
  onChange: (next: PropertyFilters) => void;
  onReset: () => void;
}

export function FilterBar({
  filters,
  totalMatches,
  totalCount,
  onChange,
  onReset,
}: FilterBarProps) {
  const sliderBounds = getBudgetSliderBounds(filters.listingType);
  const effectiveSliderValue =
    filters.maxBudget !== null
      ? Math.min(Math.max(filters.maxBudget, sliderBounds.min), sliderBounds.max)
      : sliderBounds.max;

  const hasActiveFilters =
    filters.listingType !== 'all' ||
    filters.bhk !== 'all' ||
    filters.furnishing !== 'all' ||
    filters.maxBudget !== null ||
    filters.query.trim().length > 0;

  const handleTypeChange = (listingType: 'all' | ListingType) => {
    // Reset budget cap when switching between Rent and Buy scales
    onChange({
      ...filters,
      listingType,
      maxBudget: null,
    });
  };

  return (
    <div
      aria-label="Property discovery filters"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        {/* Listing Type Segmented Control */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Filter by Rent or Buy"
            className="inline-flex p-1 bg-slate-100 rounded-lg"
          >
            {(
              [
                { value: 'all', label: 'All Homes' },
                { value: 'rent', label: 'Rent' },
                { value: 'buy', label: 'Buy' },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleTypeChange(option.value)}
                aria-pressed={filters.listingType === option.value}
                className={`px-3.5 py-1.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                  filters.listingType === option.value
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <p className="text-sm text-slate-600 tabular-nums" data-testid="results-count">
            Showing <span className="font-semibold text-slate-900">{totalMatches}</span> of{' '}
            {totalCount} verified properties
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors self-start lg:self-auto whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Filter Controls Row */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
        {/* Keyword Search */}
        <div className="lg:col-span-4">
          <label
            htmlFor="filter-keyword"
            className="block text-xs font-medium text-slate-600 mb-1.5"
          >
            Keyword or Locality
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="filter-keyword"
              type="search"
              value={filters.query}
              onChange={(e) => onChange({ ...filters, query: e.target.value })}
              placeholder="Search Indiranagar, Mumbai, balcony..."
              className="w-full h-10 pl-9 pr-3 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* BHK Filter */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-bhk"
            className="block text-xs font-medium text-slate-600 mb-1.5"
          >
            BHK Type
          </label>
          <select
            id="filter-bhk"
            value={filters.bhk}
            onChange={(e) =>
              onChange({ ...filters, bhk: e.target.value as 'all' | BhkType })
            }
            className="w-full h-10 px-3 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
          >
            <option value="all">All BHK</option>
            <option value="Studio">Studio</option>
            <option value="1 BHK">1 BHK</option>
            <option value="2 BHK">2 BHK</option>
            <option value="3 BHK">3 BHK</option>
          </select>
        </div>

        {/* Furnishing Filter */}
        <div className="lg:col-span-3">
          <label
            htmlFor="filter-furnishing"
            className="block text-xs font-medium text-slate-600 mb-1.5"
          >
            Furnishing Status
          </label>
          <select
            id="filter-furnishing"
            value={filters.furnishing}
            onChange={(e) =>
              onChange({
                ...filters,
                furnishing: e.target.value as 'all' | FurnishingStatus,
              })
            }
            className="w-full h-10 px-3 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
          >
            <option value="all">Any Furnishing</option>
            <option value="Fully Furnished">Fully Furnished</option>
            <option value="Semi-Furnished">Semi-Furnished</option>
            <option value="Unfurnished">Unfurnished</option>
          </select>
        </div>

        {/* Max Budget Slider */}
        <div className="lg:col-span-3">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label htmlFor="filter-budget" className="font-medium text-slate-600">
              Max Budget
            </label>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {filters.maxBudget !== null
                ? `Up to ${formatCompactINR(filters.maxBudget)}${
                    filters.listingType === 'rent' ? '/mo' : ''
                  }`
                : 'No Limit'}
            </span>
          </div>
          <div className="h-10 flex items-center">
            <input
              id="filter-budget"
              type="range"
              min={sliderBounds.min}
              max={sliderBounds.max}
              step={sliderBounds.step}
              value={effectiveSliderValue}
              onChange={(e) => {
                const val = Number(e.target.value);
                onChange({
                  ...filters,
                  maxBudget: val >= sliderBounds.max ? null : val,
                });
              }}
              className="w-full budget-slider"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
