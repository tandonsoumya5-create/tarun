import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

const PILLARS = [
  {
    title: '01. Specialized Focus on Life & Motor Insurance',
    body: 'Rather than spreading thin across dozens of unrelated financial products, we specialize solely in life protection and motor insurance for cars and two-wheelers.',
  },
  {
    title: '02. Requirements-First Consultation',
    body: 'Every enquiry begins with your family obligations, budget comfort, or vehicle profile—not a generic pitch.',
  },
  {
    title: '03. Clear Comparison Without Jargon',
    body: 'We break down third-party vs. comprehensive options, IDV, deductibles, and term durations in straightforward language.',
  },
  {
    title: '04. Organized Follow-Up & Renewal Care',
    body: 'Your enquiry, notes, and scheduled callback windows are tracked carefully so renewals and questions are handled on time.',
  },
];

export const WhyChooseUsPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Why Choose Us"
        description="Discover why individuals, families, and vehicle owners choose Tandon Finance & Insurance for transparent life and motor insurance guidance."
      />

      <section className="bg-[#E8F2F5]/70 border-b border-slate-200 py-14 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm font-medium text-[#176B87] mb-2">Our Commitment</p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#102B46] [text-wrap:balance] mb-4">
            Why Choose Tandon Finance &amp; Insurance
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Built for working professionals, parents, and vehicle owners who value clear explanations and reliable assistance.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {PILLARS.map((item) => (
              <div key={item.title} className="p-7 rounded-xl border border-slate-200 bg-white">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#176B87] mt-0.5 shrink-0" />
                  <div>
                    <h2 className="text-lg font-semibold text-[#102B46] mb-2">{item.title}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.body}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-8 rounded-xl bg-[#102B46] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-editorial text-2xl font-semibold mb-1">
                Ready to evaluate your coverage options?
              </h2>
              <p className="text-sm text-slate-300">
                Submit a Life or Motor enquiry and receive a structured callback.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/life-insurance"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#D5A84B] text-[#102B46] text-sm font-semibold rounded-lg hover:bg-amber-400 transition-colors whitespace-nowrap"
              >
                Life Insurance
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/motor-insurance"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 text-white text-sm font-medium rounded-lg hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                Motor Insurance
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
