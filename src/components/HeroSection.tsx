import { useState, type FormEvent } from 'react';
import { Calculator, Check, MapPin, Search, ShieldCheck } from 'lucide-react';
import type { BhkType, ListingType } from '../types/property';
import {
  calculateBrokerageSavings,
  formatCompactINR,
  formatINR,
} from '../utils/brokerage';

interface HeroSectionProps {
  onQuickSearch: (params: {
    query: string;
    listingType: ListingType;
    bhk: 'all' | BhkType;
  }) => void;
  totalVerifiedListings: number;
}

const RENT_PRESETS = [
  { label: '₹25k', value: 25000 },
  { label: '₹45k', value: 45000 },
  { label: '₹75k', value: 75000 },
];

const BUY_PRESETS = [
  { label: '₹85 L', value: 8500000 },
  { label: '₹1.5 Cr', value: 15000000 },
  { label: '₹2.5 Cr', value: 25000000 },
];

export function HeroSection({
  onQuickSearch,
  totalVerifiedListings,
}: HeroSectionProps) {
  // Quick Search State
  const [searchMode, setSearchMode] = useState<ListingType>('rent');
  const [locationQuery, setLocationQuery] = useState('');
  const [bhkChoice, setBhkChoice] = useState<'all' | BhkType>('all');

  // Brokerage Calculator State
  const [calcMode, setCalcMode] = useState<ListingType>('rent');
  const [calcAmount, setCalcAmount] = useState<string>('45000');
  const [includeGst, setIncludeGst] = useState<boolean>(true);

  const numericCalcAmount = Number(calcAmount.replace(/[^0-9]/g, '')) || 0;
  const savings = calculateBrokerageSavings(calcMode, numericCalcAmount, includeGst);

  const handleCalcModeSwitch = (mode: ListingType) => {
    setCalcMode(mode);
    setCalcAmount(mode === 'rent' ? '45000' : '15000000');
  };

  const handleQuickSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    onQuickSearch({
      query: locationQuery,
      listingType: searchMode,
      bhk: bhkChoice,
    });
  };

  return (
    <section className="bg-slate-50/70 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Editorial Headline + Quick Search Bar */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-medium text-emerald-800 mb-4">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Direct owner-verified homes</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-600 tabular-nums">
                  {totalVerifiedListings} live listings
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-slate-900 leading-[1.08] max-w-2xl">
                Find Your Next Home. Pay Zero Brokerage.
              </h1>

              <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Connect directly with verified property owners across major Indian cities.
                No middlemen, no hidden commissions, and transparent move-in terms from day one.
              </p>
            </div>

            {/* Quick Search Bar */}
            <form
              onSubmit={handleQuickSearchSubmit}
              aria-label="Quick property search"
              className="mt-8 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-4 pb-3.5 mb-3.5 border-b border-slate-100">
                <div
                  role="group"
                  aria-label="Search listing type"
                  className="inline-flex p-1 bg-slate-100 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => setSearchMode('rent')}
                    aria-pressed={searchMode === 'rent'}
                    className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                      searchMode === 'rent'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Rent
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchMode('buy')}
                    aria-pressed={searchMode === 'buy'}
                    className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                      searchMode === 'buy'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Buy
                  </button>
                </div>

                <span className="hidden sm:inline text-xs font-medium text-emerald-700">
                  100% Direct Owner Listings
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-6 relative">
                  <label htmlFor="hero-location" className="sr-only">
                    Location or locality
                  </label>
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="hero-location"
                    type="text"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="City or locality (e.g. Indiranagar, Bandra)"
                    className="w-full h-11 pl-10 pr-3.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="hero-bhk" className="sr-only">
                    BHK configuration
                  </label>
                  <select
                    id="hero-bhk"
                    value={bhkChoice}
                    onChange={(e) => setBhkChoice(e.target.value as 'all' | BhkType)}
                    className="w-full h-11 px-3 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
                  >
                    <option value="all">Any BHK</option>
                    <option value="Studio">Studio</option>
                    <option value="1 BHK">1 BHK</option>
                    <option value="2 BHK">2 BHK</option>
                    <option value="3 BHK">3 BHK</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    className="w-full h-11 px-4 inline-flex items-center justify-center gap-2 bg-[#0f1d35] text-white text-sm font-semibold rounded-lg hover:bg-[#172a4a] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                  >
                    <Search className="w-4 h-4" />
                    <span>Search</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Concise trust metrics inline row */}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-700" />
                Zero tenant or buyer commission
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-700" />
                Verified owner phone &amp; email
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-700" />
                Direct visit scheduling
              </span>
            </div>
          </div>

          {/* Right Column: Live Brokerage Savings Calculator */}
          <div className="lg:col-span-5 flex">
            <div
              aria-label="Brokerage Savings Calculator"
              className="w-full bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Calculator className="w-4 h-4 text-emerald-700 shrink-0" />
                    <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 whitespace-nowrap">
                      Brokerage Calculator
                    </h2>
                  </div>

                  <div
                    role="group"
                    aria-label="Calculator mode"
                    className="inline-flex p-0.5 bg-slate-100 rounded-md shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() => handleCalcModeSwitch('rent')}
                      aria-pressed={calcMode === 'rent'}
                      className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
                        calcMode === 'rent'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Rent
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCalcModeSwitch('buy')}
                      aria-pressed={calcMode === 'buy'}
                      className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
                        calcMode === 'buy'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Buy
                    </button>
                  </div>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="calc-price-input"
                    className="block text-xs font-medium text-slate-600 mb-1.5"
                  >
                    {calcMode === 'rent' ? 'Monthly Rent (INR)' : 'Property Price (INR)'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm font-semibold text-slate-500">
                      ₹
                    </span>
                    <input
                      id="calc-price-input"
                      type="number"
                      min={0}
                      step={calcMode === 'rent' ? 1000 : 500000}
                      value={calcAmount}
                      onChange={(e) => setCalcAmount(e.target.value)}
                      className="w-full h-11 pl-8 pr-4 font-mono tabular-nums text-base font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-slate-900 focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Quick presets */}
                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="text-xs text-slate-500">Presets:</span>
                    {(calcMode === 'rent' ? RENT_PRESETS : BUY_PRESETS).map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setCalcAmount(String(preset.value))}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors tabular-nums ${
                          numericCalcAmount === preset.value
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="mt-4 inline-flex items-center gap-2 text-xs text-slate-600 select-none">
                  <input
                    type="checkbox"
                    checked={includeGst}
                    onChange={(e) => setIncludeGst(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                  />
                  <span>Include standard 18% agency GST</span>
                </label>
              </div>

              {/* Savings Output */}
              <div className="mt-5 pt-5 border-t border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600">
                  <span>{savings.feeLabel}</span>
                  <span className="font-mono tabular-nums text-slate-800 line-through">
                    {formatINR(savings.brokerFee)}
                  </span>
                </div>

                {includeGst && (
                  <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600">
                    <span>Agency GST (18%)</span>
                    <span className="font-mono tabular-nums text-slate-800 line-through">
                      {formatINR(savings.gstAmount)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600">
                  <span>No More Broker Fee</span>
                  <span className="font-mono tabular-nums font-semibold text-emerald-700">
                    ₹0
                  </span>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-baseline justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-emerald-800">
                      Total Brokerage Saved
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Kept directly in your pocket
                    </div>
                  </div>
                  <div
                    data-testid="brokerage-saved-amount"
                    className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-emerald-700"
                  >
                    {savings.totalSaved >= 100000
                      ? formatCompactINR(savings.totalSaved)
                      : formatINR(savings.totalSaved)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
