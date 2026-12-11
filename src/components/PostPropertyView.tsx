import { useState, type FormEvent } from 'react';
import { Check, MapPin, ShieldCheck } from 'lucide-react';
import type {
  BhkType,
  FurnishingStatus,
  ListingType,
  NewListingInput,
  PropertyListing,
} from '../types/property';
import { AMENITIES_OPTIONS, DEFAULT_FALLBACK_IMAGE } from '../data/seedProperties';
import {
  calculateBrokerageSavings,
  formatCompactINR,
  formatINR,
  validateListingForm,
} from '../utils/brokerage';
import { PropertyMedia } from './PropertyMedia';

interface PostPropertyViewProps {
  onCreateListing: (listing: PropertyListing) => void;
  onCancel: () => void;
}

const INITIAL_FORM: NewListingInput = {
  title: '',
  listingType: 'rent',
  price: '',
  deposit: '',
  bhk: '2 BHK',
  areaSqft: '',
  locality: '',
  city: '',
  furnishing: 'Semi-Furnished',
  amenities: ['Covered Parking', 'Lift', '24/7 Power Backup'],
  imageUrl: '',
  ownerName: '',
  ownerPhone: '',
  ownerEmail: '',
};

export function PostPropertyView({
  onCreateListing,
  onCancel,
}: PostPropertyViewProps) {
  const [form, setForm] = useState<NewListingInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = <K extends keyof NewListingInput>(
    field: K,
    value: NewListingInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const toggleAmenity = (amenity: string) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((item) => item !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateListingForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const newListing: PropertyListing = {
      id: `prop-user-${Date.now()}`,
      title: form.title.trim(),
      listingType: form.listingType,
      price: Math.round(Number(form.price)),
      deposit: form.listingType === 'rent' ? Math.round(Number(form.deposit) || 0) : 0,
      bhk: form.bhk,
      areaSqft: Math.round(Number(form.areaSqft)),
      locality: form.locality.trim(),
      city: form.city.trim(),
      furnishing: form.furnishing,
      amenities: form.amenities,
      imageUrl: form.imageUrl.trim() || DEFAULT_FALLBACK_IMAGE,
      ownerName: form.ownerName.trim(),
      ownerPhone: form.ownerPhone.trim(),
      ownerEmail: form.ownerEmail.trim(),
      ownerVerified: true,
      postedAt: new Date().toISOString(),
      isUserCreated: true,
      availableFrom: form.listingType === 'rent' ? 'Immediate' : 'Ready to Move',
    };

    onCreateListing(newListing);
    setForm(INITIAL_FORM);
    setErrors({});
  };

  const previewPrice = Number(form.price) || (form.listingType === 'rent' ? 35000 : 12000000);
  const previewArea = Number(form.areaSqft) || 1100;
  const previewDeposit = Number(form.deposit) || 100000;
  const previewSavings = calculateBrokerageSavings(form.listingType, previewPrice, false);

  const inputClass = (field: string) =>
    `w-full h-11 px-3.5 text-sm text-slate-900 bg-slate-50 border rounded-lg placeholder:text-slate-400 focus:bg-white focus:outline-none transition-colors ${
      errors[field]
        ? 'border-rose-500 focus:border-rose-600'
        : 'border-slate-200 focus:border-slate-900'
    }`;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="max-w-2xl mb-8">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 mb-2">
          <ShieldCheck className="w-4 h-4" />
          <span>Owner Direct Listing · ₹0 Listing Fee</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          List Your Property Directly
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Publish your home in under two minutes and receive verified inquiries directly from tenants and buyers—no broker calls.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8"
        >
          {/* Step 1: Core Property Details */}
          <div className="space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900 pb-2 border-b border-slate-100">
              01. Property Overview
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-8">
                <label
                  htmlFor="post-title"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Listing Headline *
                </label>
                <input
                  id="post-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="e.g. Spacious Corner 2BHK near Metro Station"
                  className={inputClass('title')}
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="sm:col-span-4">
                <span className="block text-xs font-medium text-slate-700 mb-1.5">
                  Listing For *
                </span>
                <div
                  role="group"
                  aria-label="Listing purpose"
                  className="grid grid-cols-2 p-1 h-11 bg-slate-100 rounded-lg"
                >
                  {(['rent', 'buy'] as ListingType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => updateField('listingType', type)}
                      aria-pressed={form.listingType === type}
                      className={`text-sm font-semibold rounded-md transition-colors ${
                        form.listingType === type
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {type === 'rent' ? 'Rent' : 'Sale'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="post-price"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  {form.listingType === 'rent'
                    ? 'Monthly Rent (INR) *'
                    : 'Total Sale Price (INR) *'}
                </label>
                <input
                  id="post-price"
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e) => updateField('price', e.target.value)}
                  placeholder={form.listingType === 'rent' ? '38000' : '12500000'}
                  className={`${inputClass('price')} font-mono tabular-nums`}
                />
                {errors.price && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.price}
                  </p>
                )}
              </div>

              {form.listingType === 'rent' && (
                <div>
                  <label
                    htmlFor="post-deposit"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Security Deposit (INR) *
                  </label>
                  <input
                    id="post-deposit"
                    type="number"
                    min={0}
                    value={form.deposit}
                    onChange={(e) => updateField('deposit', e.target.value)}
                    placeholder="150000"
                    className={`${inputClass('deposit')} font-mono tabular-nums`}
                  />
                  {errors.deposit && (
                    <p className="mt-1 text-xs text-rose-600" role="alert">
                      {errors.deposit}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="post-area"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Built-up Area (sq.ft) *
                </label>
                <input
                  id="post-area"
                  type="number"
                  min={150}
                  value={form.areaSqft}
                  onChange={(e) => updateField('areaSqft', e.target.value)}
                  placeholder="1180"
                  className={`${inputClass('areaSqft')} font-mono tabular-nums`}
                />
                {errors.areaSqft && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.areaSqft}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label
                  htmlFor="post-bhk"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  BHK Type *
                </label>
                <select
                  id="post-bhk"
                  value={form.bhk}
                  onChange={(e) => updateField('bhk', e.target.value as BhkType)}
                  className={inputClass('bhk')}
                >
                  <option value="Studio">Studio</option>
                  <option value="1 BHK">1 BHK</option>
                  <option value="2 BHK">2 BHK</option>
                  <option value="3 BHK">3 BHK</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="post-furnishing"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Furnishing *
                </label>
                <select
                  id="post-furnishing"
                  value={form.furnishing}
                  onChange={(e) =>
                    updateField('furnishing', e.target.value as FurnishingStatus)
                  }
                  className={inputClass('furnishing')}
                >
                  <option value="Fully Furnished">Fully Furnished</option>
                  <option value="Semi-Furnished">Semi-Furnished</option>
                  <option value="Unfurnished">Unfurnished</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="post-locality"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Locality / Area *
                </label>
                <input
                  id="post-locality"
                  type="text"
                  value={form.locality}
                  onChange={(e) => updateField('locality', e.target.value)}
                  placeholder="e.g. Whitefield"
                  className={inputClass('locality')}
                />
                {errors.locality && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.locality}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="post-city"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  City *
                </label>
                <input
                  id="post-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className={inputClass('city')}
                />
                {errors.city && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.city}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Step 2: Amenities & Photo */}
          <div className="space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900 pb-2 border-b border-slate-100">
              02. Amenities &amp; Property Photo
            </h2>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-2.5">
                Select Available Amenities
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {AMENITIES_OPTIONS.map((amenity) => {
                  const checked = form.amenities.includes(amenity);
                  return (
                    <label
                      key={amenity}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors select-none ${
                        checked
                          ? 'border-slate-900 bg-slate-50 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAmenity(amenity)}
                        className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                      />
                      <span className="truncate">{amenity}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="post-image-url"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Property Image URL (Optional)
              </label>
              <input
                id="post-image-url"
                type="url"
                value={form.imageUrl}
                onChange={(e) => updateField('imageUrl', e.target.value)}
                placeholder="https://... (leave blank to use default interior photo)"
                className={inputClass('imageUrl')}
              />
              {errors.imageUrl ? (
                <p className="mt-1 text-xs text-rose-600" role="alert">
                  {errors.imageUrl}
                </p>
              ) : (
                <p className="mt-1 text-xs text-slate-500">
                  Leave blank to attach our default high-resolution interior photo automatically.
                </p>
              )}
            </div>
          </div>

          {/* Step 3: Owner Contact Details */}
          <div className="space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900 pb-2 border-b border-slate-100">
              03. Verified Owner Contact
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="post-owner-name"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Owner Full Name *
                </label>
                <input
                  id="post-owner-name"
                  type="text"
                  value={form.ownerName}
                  onChange={(e) => updateField('ownerName', e.target.value)}
                  placeholder="e.g. Nikhil Rao"
                  className={inputClass('ownerName')}
                />
                {errors.ownerName && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.ownerName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="post-owner-phone"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Phone Number *
                </label>
                <input
                  id="post-owner-phone"
                  type="tel"
                  value={form.ownerPhone}
                  onChange={(e) => updateField('ownerPhone', e.target.value)}
                  placeholder="+91 98450 11223"
                  className={`${inputClass('ownerPhone')} font-mono`}
                />
                {errors.ownerPhone && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.ownerPhone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="post-owner-email"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Email Address *
                </label>
                <input
                  id="post-owner-email"
                  type="email"
                  value={form.ownerEmail}
                  onChange={(e) => updateField('ownerEmail', e.target.value)}
                  placeholder="owner@domain.in"
                  className={inputClass('ownerEmail')}
                />
                {errors.ownerEmail && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.ownerEmail}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#0f1d35] rounded-lg hover:bg-[#172a4a] transition-colors"
            >
              <Check className="w-4 h-4" />
              <span>Publish Zero-Brokerage Listing</span>
            </button>
          </div>
        </form>

        {/* Live Card Preview Column */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="text-xs font-semibold text-slate-500">
            Live Feed Preview
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="relative aspect-[4/3] bg-slate-100">
              <PropertyMedia
                property={{
                  title: form.title || 'Your Property Title',
                  imageUrl: form.imageUrl.trim() || DEFAULT_FALLBACK_IMAGE,
                  bhk: form.bhk,
                  areaSqft: previewArea,
                  locality: form.locality || 'Your Locality',
                }}
                className="w-full h-full"
              />
              <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/65 via-slate-950/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs font-semibold text-white">
                <span>{form.listingType === 'rent' ? 'For Rent' : 'For Sale'}</span>
                <span className="font-mono tabular-nums">
                  Save {formatCompactINR(previewSavings.totalSaved)}
                </span>
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-700 mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Owner
                </span>
                <span className="font-mono">₹0 Brokerage</span>
              </div>

              <div className="font-display text-base font-bold text-slate-900 line-clamp-2">
                {form.title.trim() || 'Your Property Headline Appears Here'}
              </div>

              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600 truncate">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {form.locality.trim() || 'Locality'}, {form.city.trim() || 'City'}
                </span>
              </p>

              <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-baseline justify-between">
                <div>
                  <span className="font-mono tabular-nums text-xl font-bold text-slate-900">
                    {form.listingType === 'rent'
                      ? formatINR(previewPrice)
                      : formatCompactINR(previewPrice)}
                  </span>
                  {form.listingType === 'rent' && (
                    <span className="text-xs text-slate-500 ml-1">/month</span>
                  )}
                </div>
                {form.listingType === 'rent' && (
                  <span className="text-xs text-slate-500 tabular-nums">
                    Deposit {formatCompactINR(previewDeposit)}
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-2 text-xs text-slate-600">
                <span className="font-semibold text-slate-900">{form.bhk}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="tabular-nums">
                  {previewArea.toLocaleString('en-IN')} sq.ft
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{form.furnishing}</span>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Your contact details stay masked on the public feed until an interested client explicitly clicks &ldquo;Reveal Contact&rdquo;.
          </p>
        </aside>
      </div>
    </section>
  );
}
