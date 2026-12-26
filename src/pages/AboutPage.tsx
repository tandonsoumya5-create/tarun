import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { BRAND_IMAGES } from '../lib/defaults';
import { useApp } from '../contexts/AppContext';

export const AboutPage: React.FC = () => {
  const { settings } = useApp();

  return (
    <>
      <SeoHead
        title="About Us"
        description="Learn about Tandon Finance & Insurance, our customer-focused approach, and our exclusive dedication to life insurance and motor insurance."
        image={BRAND_IMAGES.advisoryOffice}
      />

      <section className="bg-[#E8F2F5]/70 border-b border-slate-200 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-[#176B87] mb-2">About Tandon Finance &amp; Insurance</p>
              <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#102B46] [text-wrap:balance] mb-5">
                Transparent Guidance Built on Trust
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6">
                Tandon Finance &amp; Insurance exists to help working professionals, families, and vehicle owners navigate life and motor insurance decisions with clarity and confidence.
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                By concentrating strictly on two essential protections—Life Insurance and Motor Insurance—we avoid generic product clutter and focus on helping you understand what actually matters for your household and vehicle.
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="h-72 sm:h-96 lg:h-full rounded-xl overflow-hidden border border-slate-200 bg-white">
                <SafeImage
                  src={BRAND_IMAGES.advisoryOffice}
                  alt="Tandon Finance and Insurance consultation room"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#102B46] mb-3">
                Our Core Principles
              </h2>
              <ul className="space-y-3 text-sm text-slate-600 leading-relaxed">
                {[
                  'Requirement-first conversations before recommending any coverage structure.',
                  'Honest explanation of exclusions, waiting periods, IDV, and renewal terms.',
                  'Respectful, scheduled follow-ups without pushy sales pressure.',
                  'Dedicated support for both new policy enquiries and timely renewals.',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#176B87] mt-0.5 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-7 rounded-xl border border-slate-200 bg-[#F8FAFC]">
              <h2 className="font-editorial text-2xl font-semibold text-[#102B46] mb-3">
                Office &amp; Consultation Details
              </h2>
              <p className="text-sm text-slate-600 mb-4">
                All contact details below are managed directly from our administrative settings:
              </p>
              <dl className="space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Business Name</dt>
                  <dd className="font-medium text-[#102B46]">{settings.businessName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Email</dt>
                  <dd className="font-medium text-[#102B46]">{settings.email}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Phone</dt>
                  <dd className="font-medium text-[#102B46]">{settings.phone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Address</dt>
                  <dd className="font-medium text-[#102B46]">{settings.address}</dd>
                </div>
              </dl>
              <div className="mt-6">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] transition-colors"
                >
                  Schedule a Consultation
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
