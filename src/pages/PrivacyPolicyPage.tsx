import React from 'react';
import { SeoHead } from '../components/SeoHead';
import { useApp } from '../contexts/AppContext';

export const PrivacyPolicyPage: React.FC = () => {
  const { settings } = useApp();

  return (
    <>
      <SeoHead
        title="Privacy Policy"
        description={`Privacy policy governing customer enquiry data collected by ${settings.businessName}.`}
      />

      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-slate-700 text-sm sm:text-base leading-relaxed">
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#102B46]">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-500">Effective Date: 2026</p>

          <p>
            {settings.businessName} respects your privacy and is committed to protecting the personal details you share when submitting life insurance, motor insurance, or general contact enquiries.
          </p>

          <h2 className="font-editorial text-xl font-semibold text-[#102B46] pt-4">
            1. Information We Collect
          </h2>
          <p>
            When you submit an enquiry form, we collect only the details you provide—such as your name, mobile number, email address, preferred callback time, date of birth or occupation (for life insurance enquiries), or vehicle category, make, model, manufacturing year, and renewal dates (for motor insurance enquiries).
          </p>

          <h2 className="font-editorial text-xl font-semibold text-[#102B46] pt-4">
            2. How We Use Your Information
          </h2>
          <p>
            Submitted details are used solely to review your insurance requirements, contact you regarding requested life or motor insurance guidance, schedule requested follow-ups, and send enquiry acknowledgements. We do not sell or rent customer contact records.
          </p>

          <h2 className="font-editorial text-xl font-semibold text-[#102B46] pt-4">
            3. Data Security &amp; Access Control
          </h2>
          <p>
            Customer enquiries are stored in access-controlled database records restricted strictly to authorized administrators. Public website visitors cannot view or list other users’ enquiry details.
          </p>

          <h2 className="font-editorial text-xl font-semibold text-[#102B46] pt-4">
            4. Contact &amp; Data Requests
          </h2>
          <p>
            To update or request deletion of your enquiry information, please contact us at{' '}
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
