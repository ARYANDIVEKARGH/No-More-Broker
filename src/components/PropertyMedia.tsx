import { useState } from 'react';
import type { BlueprintVariant, PropertyListing } from '../types/property';
import { DEFAULT_FALLBACK_IMAGE } from '../data/seedProperties';

interface PropertyMediaProps {
  property: Pick<
    PropertyListing,
    'title' | 'imageUrl' | 'blueprintVariant' | 'bhk' | 'areaSqft' | 'locality'
  >;
  className?: string;
}

function ArchitecturalFloorPlan({
  variant,
  bhk,
  areaSqft,
}: {
  variant: BlueprintVariant;
  bhk: string;
  areaSqft: number;
}) {
  const isTwoBhk = variant === 'two-bhk-jubilee';

  return (
    <div className="relative w-full h-full bg-[#f4f7f6] flex flex-col justify-start px-4 pt-3.5 pb-11 select-none overflow-hidden">
      {/* Subtle architectural drafting grid */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-45"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${variant}`}
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${variant})`} />
      </svg>

      {/* Top architectural drafting caption — padded right to clear shortlist heart button */}
      <div className="relative z-10 pr-12 flex items-center gap-2 text-[11px] font-mono text-slate-600">
        <span className="font-semibold text-slate-800 truncate">
          FLOOR PLAN · {bhk}
        </span>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <span className="tabular-nums shrink-0">
          {areaSqft.toLocaleString('en-IN')} SQ.FT
        </span>
      </div>

      {/* Floor plan vector schematic */}
      <div className="relative z-10 flex-1 flex items-center justify-center pt-2">
        {isTwoBhk ? (
          <svg
            viewBox="0 0 320 190"
            className="w-full h-full max-h-[164px]"
            role="img"
            aria-label={`Architectural 2BHK floor plan schematic covering ${areaSqft} square feet`}
          >
            {/* Outer structural walls */}
            <rect
              x="16"
              y="14"
              width="288"
              height="162"
              fill="#ffffff"
              stroke="#0f1d35"
              strokeWidth="3"
            />
            {/* Living / Dining */}
            <rect
              x="16"
              y="14"
              width="126"
              height="112"
              fill="#f8fafc"
              stroke="#334155"
              strokeWidth="1.5"
            />
            {/* Balcony */}
            <rect
              x="16"
              y="126"
              width="126"
              height="50"
              fill="#ecfdf5"
              stroke="#059669"
              strokeWidth="1.2"
              strokeDasharray="4 2"
            />
            {/* Master Bedroom */}
            <rect
              x="142"
              y="14"
              width="162"
              height="84"
              fill="#ffffff"
              stroke="#334155"
              strokeWidth="1.5"
            />
            {/* Second Bedroom */}
            <rect
              x="212"
              y="98"
              width="92"
              height="78"
              fill="#ffffff"
              stroke="#334155"
              strokeWidth="1.5"
            />
            {/* Kitchen */}
            <rect
              x="142"
              y="98"
              width="70"
              height="78"
              fill="#f1f5f9"
              stroke="#334155"
              strokeWidth="1.5"
            />

            {/* Architectural Door Arcs */}
            <path
              d="M 142 54 Q 158 54 158 70"
              fill="none"
              stroke="#059669"
              strokeWidth="1.2"
            />
            <path
              d="M 142 114 Q 156 114 156 128"
              fill="none"
              stroke="#059669"
              strokeWidth="1.2"
            />
            <path
              d="M 212 116 Q 226 116 226 130"
              fill="none"
              stroke="#059669"
              strokeWidth="1.2"
            />

            {/* Room Labels */}
            <text x="79" y="66" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="monospace">
              LIVING &amp; DINING
            </text>
            <text x="79" y="81" textAnchor="middle" fill="#64748b" fontSize="8.5" fontFamily="monospace">
              19&apos;6&quot; × 12&apos;0&quot;
            </text>

            <text x="79" y="155" textAnchor="middle" fill="#047857" fontSize="9" fontWeight="600" fontFamily="monospace">
              EAST BALCONY
            </text>

            <text x="223" y="52" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="monospace">
              MASTER SUITE
            </text>
            <text x="223" y="67" textAnchor="middle" fill="#64748b" fontSize="8.5" fontFamily="monospace">
              14&apos;0&quot; × 11&apos;6&quot;
            </text>

            <text x="177" y="136" textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="700" fontFamily="monospace">
              KITCHEN
            </text>
            <text x="177" y="150" textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="monospace">
              10&apos; × 9&apos;
            </text>

            <text x="258" y="136" textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="700" fontFamily="monospace">
              BEDROOM 2
            </text>
            <text x="258" y="150" textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="monospace">
              11&apos;6&quot; × 10&apos;
            </text>
          </svg>
        ) : (
          <svg
            viewBox="0 0 320 190"
            className="w-full h-full max-h-[164px]"
            role="img"
            aria-label={`Architectural 1BHK floor plan schematic covering ${areaSqft} square feet`}
          >
            <rect
              x="24"
              y="16"
              width="272"
              height="158"
              fill="#ffffff"
              stroke="#0f1d35"
              strokeWidth="3"
            />
            {/* Living Hall */}
            <rect
              x="24"
              y="16"
              width="144"
              height="108"
              fill="#f8fafc"
              stroke="#334155"
              strokeWidth="1.5"
            />
            {/* Park View Balcony */}
            <rect
              x="24"
              y="124"
              width="144"
              height="50"
              fill="#ecfdf5"
              stroke="#059669"
              strokeWidth="1.2"
              strokeDasharray="4 2"
            />
            {/* Bedroom */}
            <rect
              x="168"
              y="16"
              width="128"
              height="96"
              fill="#ffffff"
              stroke="#334155"
              strokeWidth="1.5"
            />
            {/* Kitchen & Utility */}
            <rect
              x="168"
              y="112"
              width="128"
              height="62"
              fill="#f1f5f9"
              stroke="#334155"
              strokeWidth="1.5"
            />

            {/* Door swings */}
            <path
              d="M 168 58 Q 184 58 184 74"
              fill="none"
              stroke="#059669"
              strokeWidth="1.2"
            />
            <path
              d="M 168 128 Q 182 128 182 142"
              fill="none"
              stroke="#059669"
              strokeWidth="1.2"
            />

            <text x="96" y="66" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="monospace">
              LIVING LOUNGE
            </text>
            <text x="96" y="81" textAnchor="middle" fill="#64748b" fontSize="8.5" fontFamily="monospace">
              15&apos;4&quot; × 11&apos;0&quot;
            </text>

            <text x="96" y="153" textAnchor="middle" fill="#047857" fontSize="9" fontWeight="600" fontFamily="monospace">
              PARK-FACING BALCONY
            </text>

            <text x="232" y="61" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="monospace">
              BEDROOM
            </text>
            <text x="232" y="76" textAnchor="middle" fill="#64748b" fontSize="8.5" fontFamily="monospace">
              12&apos;6&quot; × 10&apos;6&quot;
            </text>

            <text x="232" y="140" textAnchor="middle" fill="#0f172a" fontSize="9.5" fontWeight="700" fontFamily="monospace">
              KITCHEN + BATH
            </text>
            <text x="232" y="154" textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="monospace">
              12&apos;6&quot; × 7&apos;6&quot;
            </text>
          </svg>
        )}
      </div>
    </div>
  );
}

export function PropertyMedia({ property, className = '' }: PropertyMediaProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (property.blueprintVariant && !property.imageUrl) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <ArchitecturalFloorPlan
          variant={property.blueprintVariant}
          bhk={property.bhk}
          areaSqft={property.areaSqft}
        />
      </div>
    );
  }

  const resolvedSrc =
    !imgFailed && property.imageUrl.trim()
      ? property.imageUrl.trim()
      : DEFAULT_FALLBACK_IMAGE;

  return (
    <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
      <img
        src={resolvedSrc}
        alt={`${property.title} in ${property.locality}`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => {
          if (!imgFailed) {
            setImgFailed(true);
          }
        }}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}
