import React, { useState } from 'react';
import { ArrowDown, Car, Check, ChevronDown } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { MotorEnquiryForm } from '../components/MotorEnquiryForm';
import { BRAND_IMAGES } from '../lib/defaults';

const MOTOR_FAQS = [
  {
    q: 'What is the difference between third-party and comprehensive motor insurance?',
    a: 'Third-party insurance covers injury or property damage caused to others by your vehicle. Comprehensive insurance includes third-party liability plus protection for damage to or theft of your own vehicle.',
  },
  {
    q: 'Do you assist with both private cars and two-wheelers?',
    a: 'Yes. We provide consultation and renewal guidance for private cars as well as motorcycles and scooters.',
  },
  {
    q: 'What happens if my existing motor policy has expired?',
    a: 'Let us know in the enquiry form. Expired policies typically require timely renewal—sometimes with a quick vehicle inspection—to restore continuous protection.',
  },
  {
    q: 'What is Insured Declared Value (IDV)?',
    a: 'IDV is the current market value estimate of your vehicle used as the maximum sum insured in case of total loss or theft under a comprehensive policy.',
  },
];

export const MotorInsurancePage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <SeoHead
        title="Motor Insurance – Car & Two-Wheeler Protection"
        description="Explore car insurance, two-wheeler insurance, third-party vs. comprehensive motor insurance, renewal tips, and submit an enquiry with Tandon Finance & Insurance."
        image={BRAND_IMAGES.motorCar}
      />

      {/* Hero */}
      <section className="bg-[#E8F2F5]/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-sm font-medium text-[#176B87] mb-3">
                <Car className="w-4 h-4" />
                <span>Motor Insurance</span>
              </div>
              <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#102B46] leading-[1.14] [text-wrap:balance] mb-4">
                Reliable Protection for Your Car and Two-Wheeler
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-7">
                From mandatory third-party liability to comprehensive vehicle protection and timely renewals, get practical assistance tailored to your vehicle.
              </p>
              <div>
                <a
                  href="#motor-enquiry"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] transition-colors whitespace-nowrap"
                >
                  Request Motor Insurance Assistance
                  <ArrowDown className="w-4 h-4" />
                </a>
              </div>
            </div>
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="h-64 sm:h-80 lg:h-full rounded-xl overflow-hidden border border-slate-200 bg-white">
                <SafeImage
                  src={BRAND_IMAGES.motorCar}
                  alt="Private car covered under motor insurance"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="h-64 sm:h-80 lg:h-full rounded-xl overflow-hidden border border-slate-200 bg-white">
                <SafeImage
                  src={BRAND_IMAGES.motorBike}
                  alt="Two-wheeler motorcycle covered under motor insurance"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Educational Content + Form */}
      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 space-y-12">
              <div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-3">
                  01. What Is Motor Insurance?
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  Motor insurance protects vehicle owners against financial losses arising from road accidents, theft, fire, natural events, and legal liability toward third parties.
                </p>
              </div>

              <div className="pt-8 border-t border-slate-200">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-3">
                  02. Importance of Motor Insurance
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  Driving without valid third-party cover carries legal penalties and full personal liability in an accident. Having appropriate motor insurance safeguards both road compliance and out-of-pocket repair expenses.
                </p>
              </div>

              <div className="pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="p-6 rounded-xl border border-slate-200 bg-[#F8FAFC]">
                  <h2 className="font-editorial text-xl font-semibold text-[#102B46] mb-2">
                    03. Car Insurance
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Designed for hatchbacks, sedans, and SUVs, car insurance covers third-party liability and, under comprehensive policies, collision damage, theft, and optional add-ons like zero depreciation.
                  </p>
                </div>
                <div className="p-6 rounded-xl border border-slate-200 bg-[#F8FAFC]">
                  <h2 className="font-editorial text-xl font-semibold text-[#102B46] mb-2">
                    04. Two-Wheeler Insurance
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Built for daily commuter motorcycles and scooters, two-wheeler policies cover mandatory liability, rider personal accident cover, and optional own-damage protection.
                  </p>
                </div>
              </div>

              <div className="pt-8 border-t border-slate-200">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-4">
                  05. Third-Party vs. Comprehensive Insurance
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="p-6 rounded-xl border border-slate-200">
                    <h3 className="font-semibold text-[#102B46] mb-2">Third-Party Insurance</h3>
                    <ul className="space-y-2 text-sm text-slate-600">
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#176B87] mt-0.5 shrink-0" />
                        <span>Meets mandatory legal road requirements</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#176B87] mt-0.5 shrink-0" />
                        <span>Covers third-party injury and property damage</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#176B87] mt-0.5 shrink-0" />
                        <span>Does not cover damage to your own vehicle</span>
                      </li>
                    </ul>
                  </div>
                  <div className="p-6 rounded-xl border border-[#176B87]/40 bg-[#E8F2F5]/40">
                    <h3 className="font-semibold text-[#102B46] mb-2">Comprehensive Insurance</h3>
                    <ul className="space-y-2 text-sm text-slate-700">
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#176B87] mt-0.5 shrink-0" />
                        <span>Includes full third-party legal protection</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#176B87] mt-0.5 shrink-0" />
                        <span>Covers accidental damage, fire, and theft of your vehicle</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#176B87] mt-0.5 shrink-0" />
                        <span>Supports add-ons such as zero depreciation or roadside help</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-slate-200">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-3">
                  06. Insurance Renewal
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  Renewing prior to expiry keeps continuous protection active, helps preserve accumulated No Claim Bonus (NCB) discounts, and prevents vehicle inspection delays. Share your renewal date in our form so we can remind and guide you on time.
                </p>
              </div>

              <div className="pt-8 border-t border-slate-200">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-4">
                  07. Factors Affecting Motor Premiums
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { title: 'Make, Model & Fuel', desc: 'Vehicle segment, engine capacity, and repair parts cost.' },
                    { title: 'Vehicle Age & IDV', desc: 'Insured Declared Value adjusts with manufacturing year.' },
                    { title: 'Registration City', desc: 'Traffic density and regional risk zones affect rates.' },
                    { title: 'NCB & Add-Ons', desc: 'Claim-free history lowers premiums; optional riders add targeted cover.' },
                  ].map((item) => (
                    <div key={item.title} className="p-4 rounded-lg bg-[#E8F2F5]/60 border border-slate-200">
                      <h3 className="font-semibold text-[#102B46] text-sm mb-1">{item.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* FAQs */}
              <div className="pt-8 border-t border-slate-200">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#102B46] mb-4">
                  08. Motor Insurance FAQs
                </h2>
                <div className="space-y-3">
                  {MOTOR_FAQS.map((item, idx) => {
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

            <div id="motor-enquiry" className="lg:col-span-5 lg:sticky lg:top-24">
              <MotorEnquiryForm sourcePage="/motor-insurance" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
