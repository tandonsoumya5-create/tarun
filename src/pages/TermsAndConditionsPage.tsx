import React from 'react';
import { SeoHead } from '../components/SeoHead';
import { useApp } from '../contexts/AppContext';

export const TermsAndConditionsPage: React.FC = () => {
  const { settings } = useApp();

  return (
    <>
      <SeoHead
        title="Terms and Conditions"
        description={`Terms and conditions for using the ${settings.businessName} website and enquiry services.`}
      />

      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-slate-700 text-sm sm:text-base leading-relaxed">
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#102B46]">
            Terms and Conditions
          </h1>
          <p className="text-xs text-slate-500">Effective Date: 2026</p>

          <h2 className="font-editorial text-xl font-semibold text-[#102B46] pt-4">
            1. Scope of Services
          </h2>
          <p>
            {settings.businessName} provides informational resources and consultation assistance focused exclusively on Life Insurance and Motor Insurance. Content published on this website is educational and does not constitute an automated insurance policy contract or guaranteed premium quote.
          </p>

          <h2 className="font-editorial text-xl font-semibold text-[#102B46] pt-4">
            2. Accuracy of Submitted Details
          </h2>
          <p>
            When submitting a life or motor insurance enquiry, you agree to provide accurate contact and vehicle/coverage information so our team can respond appropriately. Final policy terms, premiums, and underwriting acceptance remain governed by the issuing insurer.
          </p>

          <h2 className="font-editorial text-xl font-semibold text-[#102B46] pt-4">
            3. Communication Consent
          </h2>
          <p>
            By checking consent on our enquiry forms, you authorize {settings.businessName} to contact you via phone, email, or WhatsApp regarding your submitted request.
          </p>

          <h2 className="font-editorial text-xl font-semibold text-[#102B46] pt-4">
            4. Enquiries
          </h2>
          <p>
            Questions regarding these terms may be directed to{' '}
            <a href={`mailto:${settings.email}`} className="text-[#176B87] underline">
              {settings.email}
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
};
