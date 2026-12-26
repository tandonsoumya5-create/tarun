import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const Footer: React.FC = () => {
  const { settings, getWhatsAppUrl } = useApp();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#102B46] text-slate-200 border-t border-[#176B87]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Summary */}
          <div>
            <h2 className="font-editorial text-xl font-semibold text-white mb-3">
              {settings.businessName}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              {settings.tagline} Focused exclusively on clear, transparent guidance for Life Insurance and Motor Insurance.
            </p>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#176B87] text-white text-sm font-medium hover:bg-[#1e7e9e] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>

          {/* Services & Company */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Insurance &amp; Company</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/life-insurance" className="hover:text-[#D5A84B] transition-colors">
                  Life Insurance
                </Link>
              </li>
              <li>
                <Link to="/motor-insurance" className="hover:text-[#D5A84B] transition-colors">
                  Motor Insurance
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#D5A84B] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/why-choose-us" className="hover:text-[#D5A84B] transition-colors">
                  Why Choose Us
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-[#D5A84B] transition-colors">
                  Knowledge Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Support &amp; Policies</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/contact" className="hover:text-[#D5A84B] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#D5A84B] transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-[#D5A84B] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#D5A84B] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-[#D5A84B] transition-colors">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Configurable Business Contact Details */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Contact Information</h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#D5A84B] mt-0.5 shrink-0" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#D5A84B] mt-0.5 shrink-0" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D5A84B] mt-0.5 shrink-0" />
                <span>{settings.address}</span>
              </li>
            </ul>
            {(settings.facebookUrl || settings.linkedinUrl || settings.instagramUrl) && (
              <div className="mt-4 flex items-center gap-4 text-xs text-slate-300">
                {settings.linkedinUrl && (
                  <a
                    href={settings.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#D5A84B] underline underline-offset-4"
                  >
                    LinkedIn
                  </a>
                )}
                {settings.facebookUrl && (
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#D5A84B] underline underline-offset-4"
                  >
                    Facebook
                  </a>
                )}
                {settings.instagramUrl && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#D5A84B] underline underline-offset-4"
                  >
                    Instagram
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {year} {settings.businessName}. All rights reserved. Life Insurance &amp; Motor Insurance Advisory.
          </p>
          <p>
            Guidance is informational; policy coverage is subject to final insurer terms and underwriting.
          </p>
        </div>
      </div>
    </footer>
  );
};
