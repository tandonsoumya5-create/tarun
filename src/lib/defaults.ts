import type { BlogCategory, BlogPost, WebsiteSettings } from '../types/insurance';

export const BRAND_IMAGES = {
  heroFamily: '/src/assets/images/hero_family_protection_1797531931457.jpg',
  lifePlanning: '/src/assets/images/service_life_insurance_1797531930923.jpg',
  motorCar: '/src/assets/images/service_motor_car_1797531932625.jpg',
  motorBike: '/src/assets/images/service_motor_bike_1797531933497.jpg',
  advisoryOffice: '/src/assets/images/about_advisory_office_1797531932976.jpg',
} as const;

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  businessName: 'Tandon Finance & Insurance',
  tagline: 'Protect What Matters. Secure What Comes Next.',
  logoUrl: '',
  phone: '+91 00000 00000 (Configure in Admin Settings)',
  whatsappNumber: '910000000000',
  whatsappDefaultMessage:
    'Hello Tandon Finance & Insurance, I would like to know more about your insurance services.',
  email: 'contact@tandonfinance-placeholder.example',
  address: 'Office Address — Configurable in Admin Dashboard Settings',
  officeHours: 'Monday to Saturday, 10:00 AM – 6:30 PM',
  facebookUrl: '',
  linkedinUrl: '',
  instagramUrl: '',
  gaMeasurementId: '',
};

export const STARTER_BLOG_CATEGORIES: Omit<BlogCategory, 'createdAt'>[] = [
  {
    id: 'life-insurance',
    slug: 'life-insurance',
    name: 'Life Insurance',
    description: 'Guides on term life protection, family income replacement, and coverage planning.',
  },
  {
    id: 'motor-insurance',
    slug: 'motor-insurance',
    name: 'Motor Insurance',
    description: 'Educational insights on car insurance, two-wheeler policies, and renewal care.',
  },
  {
    id: 'coverage-basics',
    slug: 'coverage-basics',
    name: 'Coverage Basics',
    description: 'Clear explanations of policy terms, deductibles, and claim preparedness.',
  },
];

export const STARTER_BLOG_POSTS: Omit<BlogPost, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'importance-of-life-insurance-for-families',
    slug: 'importance-of-life-insurance-for-families',
    title: 'Importance of Life Insurance: Protecting Your Family’s Long-Term Stability',
    excerpt:
      'Understand how life insurance protects household income, clears ongoing liabilities, and helps your dependents stay financially steady during uncertain times.',
    content: `## Why Life Insurance Forms the Foundation of Household Protection

When a family relies on one or two primary earners, everyday living expenses, school fees, rent, and loan commitments all depend on uninterrupted income. Life insurance is designed to step in as a financial safety net if an earning member passes away unexpectedly.

### Core Life Insurance Benefits for Households

1. **Income Replacement**: A structured term life policy helps dependents cover monthly household expenses without liquidating long-term savings.
2. **Liability Protection**: Outstanding home loans, vehicle loans, or personal obligations do not have to become a burden on family members.
3. **Long-Term Milestones**: Children’s education plans and family goals remain protected even when circumstances change.
4. **Peace of Mind**: Knowing that key responsibilities are covered lets working professionals plan ahead with confidence.

### Choosing Suitable Coverage

Rather than guessing a round number, families often consider annual household expenses, existing liabilities, and the number of years dependents will need support. Speaking with an advisor helps align your coverage amount and policy tenure with real household needs.`,
    categorySlug: 'life-insurance',
    categoryName: 'Life Insurance',
    tags: ['Life insurance', 'Importance of life insurance', 'Life insurance benefits'],
    featuredImage: BRAND_IMAGES.lifePlanning,
    imageAlt: 'Couple reviewing household life insurance plans at a wooden desk',
    metaTitle: 'Importance of Life Insurance for Families | Tandon Finance & Insurance',
    metaDescription:
      'Learn the importance of life insurance and key life insurance benefits for working professionals, couples, and parents.',
    authorName: 'Tandon Finance & Insurance Editorial',
    published: true,
    publishedAt: '2026-03-10',
  },
  {
    id: 'third-party-vs-comprehensive-motor-insurance',
    slug: 'third-party-vs-comprehensive-motor-insurance',
    title: 'Third-Party Insurance vs. Comprehensive Motor Insurance: What Vehicle Owners Should Know',
    excerpt:
      'Compare third-party liability cover and comprehensive motor insurance for cars and two-wheelers so you can renew with clarity.',
    content: `## Understanding Your Motor Insurance Options

Every car and two-wheeler owner needs valid motor insurance before taking a vehicle onto public roads. Choosing between a standalone third-party policy and a comprehensive plan depends on your vehicle age, daily usage, and repair exposure.

### What Third-Party Insurance Covers

Third-party insurance is legally required for road compliance. It covers financial liability arising from injury, death, or property damage caused to a third party by your insured vehicle. However, it does **not** cover repairs to your own car or two-wheeler.

### What Comprehensive Motor Insurance Covers

Comprehensive motor insurance combines mandatory third-party liability with Own Damage protection. Depending on policy terms, it helps cover:

- Accidental damage to your own vehicle
- Theft and fire losses
- Natural calamities and transit risks
- Optional add-ons such as zero depreciation or roadside assistance

### Car Insurance & Two-Wheeler Renewal Tips

Reviewing your policy before the expiry date helps preserve accumulated No Claim Bonus (NCB) benefits and avoids inspection delays. Always verify Insured Declared Value (IDV) and add-on relevance at each renewal.`,
    categorySlug: 'motor-insurance',
    categoryName: 'Motor Insurance',
    tags: [
      'Motor insurance',
      'Car insurance',
      'Two-wheeler insurance',
      'Third-party insurance',
      'Comprehensive motor insurance',
    ],
    featuredImage: BRAND_IMAGES.motorCar,
    imageAlt: 'Modern sedan parked on a tree-lined stone driveway',
    metaTitle: 'Third-Party vs Comprehensive Motor Insurance | Tandon Finance & Insurance',
    metaDescription:
      'Compare third-party insurance and comprehensive motor insurance for car insurance and two-wheeler insurance owners.',
    authorName: 'Tandon Finance & Insurance Editorial',
    published: true,
    publishedAt: '2026-03-18',
  },
  {
    id: 'two-wheeler-insurance-renewal-checklist',
    slug: 'two-wheeler-insurance-renewal-checklist',
    title: 'Two-Wheeler Insurance Checklist: Avoiding Coverage Gaps Before Renewal',
    excerpt:
      'A practical guide for motorcycle and scooter owners covering policy expiry windows, IDV accuracy, and essential rider protections.',
    content: `## Why Timely Two-Wheeler Insurance Matters

Two-wheelers face higher daily exposure to city traffic, weather, and minor collisions. Keeping an active two-wheeler insurance policy protects both road compliance and your repair budget.

### Key Points to Check Before Renewal

1. **Policy Expiry Date**: Renewing on time prevents lapses in coverage and protects your No Claim Bonus.
2. **Insured Declared Value (IDV)**: Confirm the declared value reflects your two-wheeler’s current fair market estimate.
3. **Personal Accident Cover**: Ensure owner-driver personal accident coverage is active as required.
4. **Accurate Vehicle Details**: Double-check registration details, engine/chassis numbers, and nominee information.

If you are unsure whether third-party or comprehensive coverage suits your riding routine, request a callback from our team for clear, jargon-free guidance.`,
    categorySlug: 'motor-insurance',
    categoryName: 'Motor Insurance',
    tags: ['Two-wheeler insurance', 'Motor insurance', 'Renewal'],
    featuredImage: BRAND_IMAGES.motorBike,
    imageAlt: 'Commuter motorcycle parked outside a sunlit stone cafe',
    metaTitle: 'Two-Wheeler Insurance Renewal Checklist | Tandon Finance & Insurance',
    metaDescription:
      'Stay protected on the road with our two-wheeler insurance renewal checklist covering IDV, NCB, and policy options.',
    authorName: 'Tandon Finance & Insurance Editorial',
    published: true,
    publishedAt: '2026-04-02',
  },
];
