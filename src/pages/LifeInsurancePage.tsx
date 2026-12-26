import React, { useState } from 'react';
import { ArrowDown, Check, ChevronDown, Shield } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { LifeEnquiryForm } from '../components/LifeEnquiryForm';
import { BRAND_IMAGES } from '../lib/defaults';

const LIFE_FAQS = [
  {
    q: 'Who should consider life insurance?',
    a: 'Working professionals, married couples, parents, and anyone with financial dependents or ongoing loan obligations benefit from having life insurance protection in place.',
  },
  {
    q: 'What is the main advantage of term life insurance?',
    a: 'Term life insurance provides high coverage for a defined policy duration at comparatively straightforward premiums, focusing purely on protecting your family’s financial stability.',
  },
  {
    q: 'What details help determine a suitable coverage amount?',
    a: 'Advisors typically review your annual income, household expenses, existing liabilities, number of dependents, and major future goals such as children’s education.',
  },
  {
    q: 'Can I request a callback at a time convenient for my schedule?',
    a: 'Yes. Select your preferred morning, afternoon, evening, or weekend callback window in the enquiry form below.',
  },
];

export const LifeInsurancePage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <SeoHead
        title="Life Insurance Advisory & Term Protection"
        description="Understand what life insurance is, why it matters, term life insurance benefits, premium factors, and submit a life insurance enquiry with Tandon Finance & Insurance."
        image={BRAND_IMAGES.lifePlanning}
      />

      {/* Hero */}
      <section className="bg-[#E8F2F5]/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-sm font-medium text-[#176B87] mb-3">
                <Shield className="w-4 h-4" />
                <span>Life Insurance</span>
              </div>
              <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#102B46] leading-[1.14] [text-wrap:balance] mb-4">
                Financial Security Designed Around Your Family
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-7">
                Life insurance helps ensure your loved ones can sustain household expenses, repay liabilities, and stay on track with future milestones even in your absence.
              </p>
              <div>
                <a
                  href="#life-enquiry"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] transition-colors whitespace-nowrap"
                >
                  Request Life Insurance Consultation
                  <ArrowDown className="w-4 h-4" />
                </a>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="h-72 sm:h-96 lg:h-full rounded-xl overflow-hidden border border-slate-200 bg-white">
                <SafeImage
                  src={BRAND_IMAGES.lifePlanning}
                  alt="Couple reviewing life insurance options together"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Form Layout */}
      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Educational Sections */}
            <div className="lg:col-span-7 space-y-12">
              <div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-3">
                  01. What Is Life Insurance?
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  Life insurance is a protection contract between a policyholder and an insurer. In exchange for regular premiums, the insurer provides a pre-agreed financial payout (sum assured) to designated beneficiaries if the insured individual passes away during the policy term.
                </p>
              </div>

              <div className="pt-8 border-t border-slate-200">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-3">
                  02. Why Life Insurance Matters
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  For families relying on active monthly earnings, an unexpected loss can immediately disrupt rent, school fees, healthcare costs, and loan repayments. Life insurance serves as an income cushion so loved ones are not forced into financial distress.
                </p>
              </div>

              <div className="pt-8 border-t border-slate-200">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-4">
                  03. Benefits of Life Insurance
                </h2>
                <ul className="space-y-3 text-slate-700 text-sm sm:text-base">
                  {[
                    'Provides dependable financial continuity for spouse, children, and dependent parents.',
                    'Helps clear outstanding home, vehicle, or personal liabilities without depleting savings.',
                    'Supports long-term commitments such as higher education and family responsibilities.',
                    'Encourages structured protection planning early in your career when premiums are typically lower.',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <Check className="w-4 h-4 text-[#176B87] mt-1 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8 border-t border-slate-200">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-3">
                  04. Term Life Insurance
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  Term life insurance focuses purely on life cover for a selected period—such as 20, 30, or up to retirement age. Because it prioritizes protection rather than complex savings components, it typically allows families to secure a meaningful coverage amount efficiently.
                </p>
              </div>

              <div className="pt-8 border-t border-slate-200">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-3">
                  05. How Life Insurance Works
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  You select a coverage amount, policy duration, and nominee(s), then complete underwriting disclosures honestly. Once issued, paying premiums on schedule keeps the protection active throughout the term, ensuring your nominee can file a claim if an insured event occurs.
                </p>
              </div>

              <div className="pt-8 border-t border-slate-200">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-4">
                  06. Factors Affecting Premiums
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { title: 'Age at Entry', desc: 'Securing coverage younger generally lowers long-term premium costs.' },
                    { title: 'Desired Sum Assured', desc: 'Higher coverage amounts require proportionally higher premiums.' },
                    { title: 'Policy Tenure', desc: 'Longer protection horizons affect risk duration and pricing.' },
                    { title: 'Health & Lifestyle', desc: 'Medical history, tobacco use, and occupation profile influence underwriting.' },
                  ].map((factor) => (
                    <div key={factor.title} className="p-4 rounded-lg bg-[#E8F2F5]/60 border border-slate-200">
                      <h3 className="font-semibold text-[#102B46] text-sm mb-1">{factor.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{factor.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-8 border-t border-slate-200">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-3">
                  07. Choosing Suitable Coverage
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  A thoughtful benchmark accounts for 10 to 15 times annual household income plus active loans, adjusted for existing liquid savings and how many years your dependents rely on your earnings. Our consultation helps tailor this calculation to your situation.
                </p>
              </div>

              {/* FAQs */}
              <div className="pt-8 border-t border-slate-200">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-4">
                  08. Life Insurance FAQs
                </h2>
                <div className="space-y-3">
                  {LIFE_FAQS.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={item.q} className="border border-slate-200 rounded-xl overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50"
                        >
                          <span className="font-medium text-sm text-[#102B46]">{item.q}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                            {item.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Enquiry Form */}
            <div id="life-enquiry" className="lg:col-span-5 lg:sticky lg:top-24">
              <LifeEnquiryForm sourcePage="/life-insurance" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
