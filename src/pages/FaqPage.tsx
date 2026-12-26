import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

const ALL_FAQS = [
  {
    category: 'General',
    q: 'What types of insurance does Tandon Finance & Insurance advise on?',
    a: 'We focus exclusively on Life Insurance and Motor Insurance (for private cars and two-wheelers). We do not offer health insurance, loans, or unrelated investment products.',
  },
  {
    category: 'General',
    q: 'How soon will I receive a response after submitting an enquiry?',
    a: 'Every enquiry is recorded with your preferred callback window and reviewed promptly by our advisory team.',
  },
  {
    category: 'Life Insurance',
    q: 'Why is term life insurance widely recommended for earners with dependents?',
    a: 'Term life insurance delivers pure financial protection for a chosen duration, helping families replace income and settle obligations without complex investment lock-ins.',
  },
  {
    category: 'Life Insurance',
    q: 'What information should I keep ready for a life insurance consultation?',
    a: 'Your age, occupation, approximate annual household expenses, existing loans, and desired coverage range help us structure a focused conversation.',
  },
  {
    category: 'Motor Insurance',
    q: 'Should I choose third-party or comprehensive motor insurance?',
    a: 'Third-party coverage meets legal road compliance and covers liability to others. Comprehensive coverage adds protection for accidental damage, fire, and theft of your own car or two-wheeler.',
  },
  {
    category: 'Motor Insurance',
    q: 'Can you help renew an expiring car or two-wheeler policy?',
    a: 'Yes. Submit your vehicle details and renewal date on our Motor Insurance page so we can assist before your current policy lapses.',
  },
];

export const FaqPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      <SeoHead
        title="Frequently Asked Questions"
        description="Answers to common questions about life insurance, motor insurance, third-party vs. comprehensive cover, and consulting with Tandon Finance & Insurance."
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: ALL_FAQS.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        }}
      />

      <section className="bg-[#E8F2F5]/70 border-b border-slate-200 py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm font-medium text-[#176B87] mb-2">Help Center</p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#102B46] mb-3">
            Frequently Asked Questions
          </h1>
          <p className="text-slate-600">
            Clear answers on life protection, car and two-wheeler policies, and our consultation workflow.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          {ALL_FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="border border-slate-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50"
                >
                  <div>
                    <span className="text-xs font-medium text-[#176B87] block mb-0.5">
                      {item.category}
                    </span>
                    <span className="font-medium text-[#102B46]">{item.q}</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-3 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}

          <div className="pt-8 text-center">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] transition-colors"
            >
              Still have a question? Contact Us
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
