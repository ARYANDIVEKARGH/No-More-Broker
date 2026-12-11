import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Eye,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { InquiryFormInput, PropertyListing } from '../types/property';
import {
  calculateBrokerageSavings,
  formatCompactINR,
  formatINR,
  maskEmail,
  maskPhone,
  validateInquiryForm,
} from '../utils/brokerage';
import { PropertyMedia } from './PropertyMedia';

interface OwnerConnectionModalProps {
  property: PropertyListing | null;
  onClose: () => void;
  onSubmitInquiry: (property: PropertyListing, input: InquiryFormInput) => void;
}

export function OwnerConnectionModal({
  property,
  onClose,
  onSubmitInquiry,
}: OwnerConnectionModalProps) {
  const [contactRevealed, setContactRevealed] = useState(false);
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);
  const [senderName, setSenderName] = useState('');
  const [moveInDate, setMoveInDate] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!property) return;
    setContactRevealed(false);
    setCopiedField(null);
    setSenderName('');
    setMoveInDate('');
    setMessage('');
    setErrors({});
  }, [property]);

  useEffect(() => {
    if (!property) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [property, onClose]);

  if (!property) return null;

  const savings = calculateBrokerageSavings(property.listingType, property.price, false);

  const handleCopy = async (field: 'phone' | 'email', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Fallback silently if clipboard permission is unavailable
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const formValues: InquiryFormInput = {
      senderName,
      moveInDate,
      message,
    };
    const nextErrors = validateInquiryForm(formValues);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmitInquiry(property, {
      senderName: senderName.trim(),
      moveInDate: moveInDate.trim(),
      message: message.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-[2px] overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="owner-modal-title"
        className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 bg-white shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Direct Owner Connection</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono tabular-nums">₹0 Brokerage</span>
            </div>
            <h2
              id="owner-modal-title"
              className="mt-1 font-display text-lg sm:text-xl font-bold text-slate-900"
            >
              {property.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close owner connection modal"
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Property Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-5 aspect-[4/3] rounded-lg overflow-hidden border border-slate-200">
              <PropertyMedia property={property} className="w-full h-full" />
            </div>

            <div className="sm:col-span-7 space-y-2.5">
              <p className="flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  {property.locality}, {property.city}
                </span>
              </p>

              <div className="flex items-baseline gap-2.5">
                <span className="font-mono tabular-nums text-2xl font-bold text-slate-900">
                  {property.listingType === 'rent'
                    ? formatINR(property.price)
                    : formatCompactINR(property.price)}
                </span>
                {property.listingType === 'rent' && (
                  <span className="text-xs text-slate-500">/month</span>
                )}
                {property.listingType === 'rent' && (
                  <span className="text-xs text-slate-500 tabular-nums">
                    · Deposit {formatCompactINR(property.deposit)}
                  </span>
                )}
              </div>

              <div className="text-xs font-medium text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-semibold text-slate-900">{property.bhk}</span>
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
                {property.floorInfo && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span>{property.floorInfo}</span>
                  </>
                )}
              </div>

              {property.amenities.length > 0 && (
                <p className="text-xs text-slate-500 leading-relaxed">
                  Amenities: {property.amenities.join(' · ')}
                </p>
              )}

              <div className="pt-1 text-xs font-medium text-emerald-800">
                Estimated brokerage saved on this home:{' '}
                <span className="font-mono tabular-nums font-bold">
                  {formatINR(savings.totalSaved)}
                </span>
              </div>
            </div>
          </div>

          {/* Verified Owner Contact Section */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500">Property Owner</div>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="font-display text-base font-bold text-slate-900">
                    {property.ownerName}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                </div>
              </div>

              {!contactRevealed && (
                <button
                  type="button"
                  onClick={() => setContactRevealed(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-emerald-900 bg-emerald-100 hover:bg-emerald-200/80 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Eye className="w-4 h-4" />
                  <span>Reveal Contact</span>
                </button>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5 flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span
                    data-testid="owner-phone-value"
                    className="font-mono tabular-nums text-xs sm:text-[13px] text-slate-900 whitespace-nowrap"
                  >
                    {contactRevealed
                      ? property.ownerPhone
                      : maskPhone(property.ownerPhone)}
                  </span>
                </div>
                {contactRevealed && (
                  <button
                    type="button"
                    onClick={() => handleCopy('phone', property.ownerPhone)}
                    aria-label="Copy owner phone number"
                    className="p-1.5 text-slate-500 hover:text-slate-900 rounded transition-colors shrink-0"
                  >
                    {copiedField === 'phone' ? (
                      <Check className="w-4 h-4 text-emerald-700" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>

              <div className="sm:col-span-7 flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span
                    data-testid="owner-email-value"
                    className="font-mono text-xs sm:text-[13px] text-slate-900 truncate"
                  >
                    {contactRevealed
                      ? property.ownerEmail
                      : maskEmail(property.ownerEmail)}
                  </span>
                </div>
                {contactRevealed && (
                  <button
                    type="button"
                    onClick={() => handleCopy('email', property.ownerEmail)}
                    aria-label="Copy owner email address"
                    className="p-1.5 text-slate-500 hover:text-slate-900 rounded transition-colors shrink-0"
                  >
                    {copiedField === 'email' ? (
                      <Check className="w-4 h-4 text-emerald-700" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Direct Inquiry Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Send Direct Inquiry
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Your inquiry goes straight to {property.ownerName} and is logged in the Owner Dashboard.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="inquiry-name"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Your Full Name *
                </label>
                <input
                  id="inquiry-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => {
                    setSenderName(e.target.value);
                    if (errors.senderName) setErrors((prev) => ({ ...prev, senderName: '' }));
                  }}
                  placeholder="e.g. Rohan Deshpande"
                  className={`w-full h-10 px-3 text-sm text-slate-900 bg-slate-50 border rounded-lg focus:bg-white focus:outline-none transition-colors ${
                    errors.senderName
                      ? 'border-rose-500 focus:border-rose-600'
                      : 'border-slate-200 focus:border-slate-900'
                  }`}
                />
                {errors.senderName && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.senderName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inquiry-movein"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Preferred Move-in Date *
                </label>
                <input
                  id="inquiry-movein"
                  type="date"
                  value={moveInDate}
                  onChange={(e) => {
                    setMoveInDate(e.target.value);
                    if (errors.moveInDate) setErrors((prev) => ({ ...prev, moveInDate: '' }));
                  }}
                  className={`w-full h-10 px-3 text-sm text-slate-900 bg-slate-50 border rounded-lg focus:bg-white focus:outline-none transition-colors ${
                    errors.moveInDate
                      ? 'border-rose-500 focus:border-rose-600'
                      : 'border-slate-200 focus:border-slate-900'
                  }`}
                />
                {errors.moveInDate && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.moveInDate}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="inquiry-message"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Message to Owner *
              </label>
              <textarea
                id="inquiry-message"
                rows={3}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: '' }));
                }}
                placeholder="Introduce yourself, mention preferred visit timing, and any questions about the property..."
                className={`w-full p-3 text-sm text-slate-900 bg-slate-50 border rounded-lg focus:bg-white focus:outline-none transition-colors resize-none ${
                  errors.message
                    ? 'border-rose-500 focus:border-rose-600'
                    : 'border-slate-200 focus:border-slate-900'
                }`}
              />
              {errors.message && (
                <p className="mt-1 text-xs text-rose-600" role="alert">
                  {errors.message}
                </p>
              )}
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0f1d35] rounded-lg hover:bg-[#172a4a] transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Send Direct Inquiry</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
