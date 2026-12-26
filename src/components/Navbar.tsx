import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Life Insurance', to: '/life-insurance' },
  { label: 'Motor Insurance', to: '/motor-insurance' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const { settings } = useApp();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="text-lg font-semibold tracking-tight text-[#102B46] whitespace-nowrap shrink-0 flex items-center gap-2.5"
        >
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.businessName}
              referrerPolicy="no-referrer"
              className="h-8 w-auto object-contain"
            />
          ) : null}
          <span className="font-editorial">{settings.businessName}</span>
        </Link>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  active
                    ? 'text-[#102B46] border-[#D5A84B]'
                    : 'border-transparent hover:text-[#102B46] hover:border-slate-300'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA + Mobile Drawer Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/contact"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#102B46] rounded-lg hover:bg-[#176B87] transition-colors whitespace-nowrap shrink-0"
          >
            Get Consultation
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-[#102B46] hover:bg-slate-50 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#E8F2F5] text-[#102B46]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <Link
              to="/about"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 text-sm text-slate-600 hover:text-[#102B46]"
            >
              About Us
            </Link>
            <Link
              to="/why-choose-us"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 text-sm text-slate-600 hover:text-[#102B46]"
            >
              Why Choose Us
            </Link>
            <Link
              to="/faq"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 text-sm text-slate-600 hover:text-[#102B46]"
            >
              FAQ
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-white bg-[#102B46] rounded-lg"
            >
              Get a Free Consultation
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
