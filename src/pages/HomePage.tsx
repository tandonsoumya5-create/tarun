import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Car, Check, ChevronDown, MessageCircle, Shield, Users } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { BRAND_IMAGES, STARTER_BLOG_POSTS } from '../lib/defaults';
import { fetchPublishedBlogs } from '../lib/blogService';
import { useApp } from '../contexts/AppContext';
import type { BlogPost } from '../types/insurance';

const HOME_FAQS = [
  {
    q: 'What insurance services does Tandon Finance & Insurance focus on?',
    a: 'We focus exclusively on Life Insurance and Motor Insurance (for private cars and two-wheelers) so every client receives dedicated, structured guidance without unrelated product distractions.',
  },
  {
    q: 'How do I request a consultation or coverage comparison?',
    a: 'You can complete the Life Insurance or Motor Insurance enquiry form on our website, send us a message on the Contact Us page, or start a conversation directly via WhatsApp.',
  },
  {
    q: 'Is there a fee to submit an insurance enquiry?',
    a: 'Submitting an enquiry or requesting an initial consultation through our website is free and carries no obligation.',
  },
  {
    q: 'Can you help with existing motor insurance renewals as well as new policies?',
    a: 'Yes. Whether you are insuring a newly purchased vehicle, renewing an active policy before expiry, or restoring an expired policy, we guide you through third-party and comprehensive options.',
  },
];

export const HomePage: React.FC = () => {
  const { settings, getWhatsAppUrl } = useApp();
  const [blogs, setBlogs] = useState<BlogPost[]>(STARTER_BLOG_POSTS as BlogPost[]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    void fetchPublishedBlogs().then((posts) => {
      if (posts.length > 0) setBlogs(posts.slice(0, 3));
    });
  }, []);

  return (
    <>
      <SeoHead
        title={`${settings.businessName} – Life & Motor Insurance Advisory`}
        description="Make informed insurance decisions with Tandon Finance & Insurance. Explore life and motor insurance options and get assistance based on your requirements."
        image={BRAND_IMAGES.heroFamily}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'FinancialService',
          name: settings.businessName,
          description:
            'Dedicated advisory and enquiry assistance for Life Insurance and Motor Insurance.',
          url: window.location.origin,
          serviceType: ['Life Insurance', 'Motor Insurance'],
        }}
      />

      {/* 1. Hero Banner */}
      <section className="bg-[#E8F2F5]/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-sm font-medium text-[#176B87] mb-3">
                Life Insurance · Motor Insurance
              </p>
              <h1 className="font-editorial text-[clamp(2.25rem,4vw,3.5rem)] font-semibold text-[#102B46] leading-[1.12] tracking-tight [text-wrap:balance] mb-5">
                Protect What Matters. Secure What Comes Next.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                Make informed insurance decisions with Tandon Finance &amp; Insurance. Explore life and motor insurance options and get assistance based on your requirements.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] transition-colors whitespace-nowrap"
                >
                  Get a Free Consultation
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#services"
                  className="inline-flex items-center justify-center px-6 py-3.5 bg-white text-[#102B46] border border-slate-300 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  Explore Our Services
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6"
            >
              <div className="h-72 sm:h-96 lg:h-full min-h-[340px] rounded-xl overflow-hidden border border-slate-200 bg-white">
                <SafeImage
                  src={BRAND_IMAGES.heroFamily}
                  alt="Family protected by thoughtful financial planning in a sunlit living room"
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Core Services: Life Insurance & Motor Insurance */}
      <section id="services" className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-[#176B87] mb-2">Focused Expertise</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#102B46] [text-wrap:balance]">
              Two Essential Areas of Protection
            </h2>
            <p className="text-slate-600 mt-3 leading-relaxed">
              We dedicate our entire practice to life protection for households and motor coverage for private cars and two-wheelers.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* Life Insurance Service Card */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                <SafeImage
                  src={BRAND_IMAGES.lifePlanning}
                  alt="Couple planning household life insurance coverage"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-sm font-medium text-[#176B87] mb-2">
                    <Shield className="w-4 h-4" />
                    <span>01. Life Insurance</span>
                  </div>
                  <h3 className="font-editorial text-2xl font-semibold text-[#102B46] mb-3">
                    Household &amp; Term Life Protection
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-5">
                    Safeguard your family’s lifestyle, income stability, and long-term responsibilities with structured term life and protection guidance tailored to your stage of life.
                  </p>
                  <ul className="space-y-2 text-sm text-slate-700 mb-7">
                    <li className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#176B87] mt-0.5 shrink-0" />
                      <span>Income replacement planning for working professionals and parents</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#176B87] mt-0.5 shrink-0" />
                      <span>Clear explanation of term coverage, tenure, and premium factors</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#176B87] mt-0.5 shrink-0" />
                      <span>Personalized callback based on your desired coverage range</span>
                    </li>
                  </ul>
                </div>
                <Link
                  to="/life-insurance"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] transition-colors w-full sm:w-auto self-start whitespace-nowrap"
                >
                  Explore Life Insurance
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Motor Insurance Service Card */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                <SafeImage
                  src={BRAND_IMAGES.motorCar}
                  alt="Modern family car parked cleanly on a residential driveway"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-sm font-medium text-[#176B87] mb-2">
                    <Car className="w-4 h-4" />
                    <span>02. Motor Insurance</span>
                  </div>
                  <h3 className="font-editorial text-2xl font-semibold text-[#102B46] mb-3">
                    Car &amp; Two-Wheeler Insurance
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-5">
                    Stay compliant and protected on every journey with clear guidance across third-party liability, comprehensive motor policies, and timely renewals.
                  </p>
                  <ul className="space-y-2 text-sm text-slate-700 mb-7">
                    <li className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#176B87] mt-0.5 shrink-0" />
                      <span>Coverage assistance for private cars, motorcycles, and scooters</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#176B87] mt-0.5 shrink-0" />
                      <span>Side-by-side clarity on third-party vs. comprehensive plans</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#176B87] mt-0.5 shrink-0" />
                      <span>Renewal support to help protect No Claim Bonus and IDV accuracy</span>
                    </li>
                  </ul>
                </div>
                <Link
                  to="/motor-insurance"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] transition-colors w-full sm:w-auto self-start whitespace-nowrap"
                >
                  Explore Motor Insurance
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Why Choose Tandon Finance & Insurance */}
      <section className="py-16 lg:py-24 bg-[#E8F2F5]/60 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-[#176B87] mb-2">Why Choose Us</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#102B46] [text-wrap:balance] mb-4">
                Clarity Before Commitment
              </h2>
              <p className="text-slate-600 leading-relaxed mb-6">
                Insurance paperwork can feel overwhelming when terms are rushed. We focus on straightforward explanations, transparent communication, and requirements-first guidance.
              </p>
              <Link
                to="/why-choose-us"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#102B46] hover:text-[#176B87] transition-colors"
              >
                Read our advisory approach
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-base font-semibold text-[#102B46] mb-2">
                  Dedicated Life &amp; Motor Focus
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  We do not dilute our guidance across unrelated products—every conversation focuses squarely on your life or vehicle protection needs.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-base font-semibold text-[#102B46] mb-2">
                  Plain-Language Explanations
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Understand deductibles, Insured Declared Value (IDV), term tenures, and exclusions in everyday English before you decide.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-base font-semibold text-[#102B46] mb-2">
                  Structured Follow-Up
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Every enquiry is logged with your preferred callback schedule and vehicle or household details so you never have to repeat yourself.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-base font-semibold text-[#102B46] mb-2">
                  Direct Human Access
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Connect smoothly by enquiry form, email, phone callback, or WhatsApp whenever you have a question about coverage or renewals.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-[#176B87] mb-2">Simple Process</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#102B46] [text-wrap:balance]">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-t-2 border-[#102B46] pt-6">
              <p className="font-mono text-sm font-medium text-[#D5A84B] mb-2">Step 01</p>
              <h3 className="text-lg font-semibold text-[#102B46] mb-2">
                Share Your Requirements
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Complete the short Life Insurance or Motor Insurance enquiry form with your coverage priorities or vehicle details.
              </p>
            </div>
            <div className="border-t-2 border-[#176B87] pt-6">
              <p className="font-mono text-sm font-medium text-[#D5A84B] mb-2">Step 02</p>
              <h3 className="text-lg font-semibold text-[#102B46] mb-2">
                Review Options Clearly
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                We contact you during your preferred window to walk through suitable coverage types, key inclusions, and premium factors.
              </p>
            </div>
            <div className="border-t-2 border-[#D5A84B] pt-6">
              <p className="font-mono text-sm font-medium text-[#D5A84B] mb-2">Step 03</p>
              <h3 className="text-lg font-semibold text-[#102B46] mb-2">
                Proceed With Confidence
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Receive ongoing support for policy documentation, renewals, and future updates whenever your needs evolve.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Insurance Awareness Section */}
      <section className="py-16 lg:py-20 bg-[#102B46] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2 text-[#D5A84B] text-sm font-medium mb-3">
                <Users className="w-4 h-4" />
                <span>Insurance Awareness</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold [text-wrap:balance] mb-4">
                Preparedness Protects Both Income and Everyday Mobility
              </h2>
              <p className="text-slate-300 leading-relaxed mb-6">
                Whether you are starting your career, raising a family, or commuting daily by car or two-wheeler, timely insurance decisions prevent unexpected financial disruption.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-white/15">
                <div>
                  <h3 className="font-semibold text-white mb-1">For Families &amp; Earners</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Life insurance safeguards dependents against income loss and outstanding household commitments.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">For Vehicle Owners</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Motor insurance fulfills legal third-party requirements and shields against sudden repair expenses.
                  </p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-white/15">
                <SafeImage
                  src={BRAND_IMAGES.motorBike}
                  alt="Modern two-wheeler parked outside a sunlit stone cafe"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Latest Blog Articles */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-medium text-[#176B87] mb-2">Knowledge Center</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#102B46]">
                Latest Insurance Guides
              </h2>
            </div>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#102B46] hover:text-[#176B87] whitespace-nowrap"
            >
              View all articles
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {blogs.map((post) => (
              <article
                key={post.slug}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <SafeImage
                    src={post.featuredImage}
                    alt={post.imageAlt || post.title}
                    className="w-full h-full object-cover"
                    fallbackLabel={post.categoryName}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-medium text-[#176B87]">{post.categoryName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.publishedAt || '2026'}</span>
                    </div>
                    <h3 className="font-editorial text-xl font-semibold text-[#102B46] mb-2 leading-snug">
                      <Link
                        to={`/blog/${post.slug}`}
                        className="hover:text-[#176B87] transition-colors"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4">
                      {post.excerpt}
                    </p>
                  </div>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#102B46] hover:text-[#176B87]"
                  >
                    Read article
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ Preview */}
      <section className="py-16 lg:py-24 bg-[#E8F2F5]/50 border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-medium text-[#176B87] mb-2">Common Questions</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#102B46]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                  >
                    <span className="font-medium text-[#102B46] text-sm sm:text-base">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="text-center mt-8">
            <Link
              to="/faq"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#102B46] hover:text-[#176B87]"
            >
              View all FAQs
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Contact CTA */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#102B46] [text-wrap:balance] mb-4">
            Ready to Discuss Your Life or Motor Insurance Needs?
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto mb-8 leading-relaxed">
            Reach out for a clear, requirement-focused consultation or message us directly on WhatsApp.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] transition-colors whitespace-nowrap"
            >
              Get a Free Consultation
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#E8F2F5] text-[#102B46] text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              Message on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
};
