import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ActiveTab } from '../types/property';

interface NavbarProps {
  activeTab: ActiveTab;
  shortlistedCount: number;
  inquiryCount: number;
  onSelectTab: (tab: ActiveTab) => void;
}

export function Navbar({
  activeTab,
  shortlistedCount,
  inquiryCount,
  onSelectTab,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (tab: ActiveTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const navLinkClass = (tab: ActiveTab) =>
    `relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900 ${
      activeTab === tab
        ? 'text-slate-900 font-semibold after:absolute after:inset-x-0 after:-bottom-[21px] after:h-[2px] after:bg-slate-900'
        : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('explore')}
          className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900"
        >
          No More Broker
        </button>

        {/* Zone 2: Clean single-line text navigation tabs */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          <button
            type="button"
            onClick={() => handleNav('explore')}
            aria-current={activeTab === 'explore' ? 'page' : undefined}
            className={navLinkClass('explore')}
          >
            Explore
          </button>
          <button
            type="button"
            onClick={() => handleNav('shortlisted')}
            aria-current={activeTab === 'shortlisted' ? 'page' : undefined}
            className={navLinkClass('shortlisted')}
          >
            Shortlisted{' '}
            <span className="tabular-nums text-slate-500">({shortlistedCount})</span>
          </button>
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            aria-current={activeTab === 'dashboard' ? 'page' : undefined}
            className={navLinkClass('dashboard')}
          >
            Owner Dashboard
            {inquiryCount > 0 && (
              <span className="ml-1 tabular-nums text-emerald-700 font-semibold">
                ({inquiryCount})
              </span>
            )}
          </button>
        </nav>

        {/* Zone 3: Single primary CTA action + Mobile Menu Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('post')}
            aria-current={activeTab === 'post' ? 'page' : undefined}
            className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
              activeTab === 'post'
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-[#0f1d35] text-white hover:bg-[#172a4a]'
            }`}
          >
            Post Property
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-sm"
        >
          <button
            type="button"
            onClick={() => handleNav('explore')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'explore'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Explore
          </button>
          <button
            type="button"
            onClick={() => handleNav('shortlisted')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'shortlisted'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Shortlisted ({shortlistedCount})
          </button>
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'dashboard'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Owner Dashboard{inquiryCount > 0 ? ` (${inquiryCount})` : ''}
          </button>
        </nav>
      )}
    </header>
  );
}
