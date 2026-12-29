/**
 * Business Verity seed data, 10 review criteria, 10 evidence-backed Red Flags,
 * and brand-safe scam report records.
 */

/**
 * @typedef {Object} CriterionDef
 * @property {string} id
 * @property {string} label
 */

/**
 * @typedef {Object} RedFlagDef
 * @property {string} id
 * @property {string} label
 * @property {'serious' | 'minor'} severity
 */

/**
 * @typedef {Object} BusinessReview
 * @property {string} id
 * @property {string} author
 * @property {string} date
 * @property {boolean} verifiedProof
 * @property {boolean} humanChecked
 * @property {string} text
 * @property {Record<string, number>} ratings
 * @property {string[]} redFlags
 * @property {string | null} evidenceLabel
 * @property {{ author: string, date: string, text: string } | null} businessReply
 */

/**
 * @typedef {Object} BusinessProfile
 * @property {string} id
 * @property {string} name
 * @property {'businesses' | 'products'} scope
 * @property {string} subtitle
 * @property {string} domain
 * @property {string} monogram
 * @property {'teal' | 'navy' | 'forest'} monogramTheme
 * @property {boolean} verified
 * @property {number} reviewsCount
 * @property {number} verifiedProofPct
 * @property {string} activeYears
 * @property {BusinessReview[]} reviews
 */

/**
 * @typedef {Object} ScamReportRecord
 * @property {string} id
 * @property {string} identifier
 * @property {string[]} aliases
 * @property {string} category
 * @property {string} publishedDate
 * @property {number} reportCount
 * @property {'Unresolved — Published' | 'Repeat Report — Published'} status
 * @property {'No refund issued' | 'Partial refund issued'} refundOutcome
 * @property {string} summary
 */

/** @type {readonly CriterionDef[]} */
export const CRITERIA = Object.freeze([
  { id: 'asAdvertised', label: 'As Advertised' },
  { id: 'refundHandling', label: 'Refund Handling' },
  { id: 'transparency', label: 'Transparency' },
  { id: 'businessLongevity', label: 'Business Longevity' },
  { id: 'deliverySpeed', label: 'Delivery Speed' },
  { id: 'behaviorTowardCustomer', label: 'Behavior Toward Customer' },
  { id: 'valueForMoney', label: 'Value for Money' },
  { id: 'afterSaleSupport', label: 'After-Sale Support' },
  { id: 'checkoutExperience', label: 'Checkout Experience' },
  { id: 'whatOthersSay', label: 'What Others Say' },
]);

/** @type {readonly RedFlagDef[]} */
export const RED_FLAGS = Object.freeze([
  { id: 'bait-and-switch', label: 'Bait-and-Switch', severity: 'serious' },
  { id: 'subscription-traps', label: 'Subscription Traps', severity: 'serious' },
  { id: 'forced-auto-renewal', label: 'Forced Auto-Renewal', severity: 'serious' },
  { id: 'hidden-fees', label: 'Hidden Fees', severity: 'serious' },
  { id: 'silent-renewals', label: 'Silent Renewals', severity: 'serious' },
  { id: 'misleading-marketing', label: 'Misleading Marketing', severity: 'serious' },
  { id: 'unexpected-price-hike', label: 'Unexpected Price Hike', severity: 'minor' },
  { id: 'fake-sales-urgency', label: 'Fake Sales & Urgency', severity: 'minor' },
  { id: 'fake-discounts', label: 'Fake Discounts', severity: 'minor' },
  { id: 'excessive-marketing-spam', label: 'Excessive Marketing Spam', severity: 'minor' },
]);

/** @type {BusinessProfile[]} */
export const BUSINESSES = [
  {
    id: 'northstar-cloud',
    name: 'Northstar Cloud',
    scope: 'businesses',
    subtitle: 'Cloud Infrastructure',
    domain: 'northstarcloud.com',
    monogram: 'NC',
    monogramTheme: 'teal',
    verified: true,
    reviewsCount: 418,
    verifiedProofPct: 100,
    activeYears: '6 yrs',
    reviews: [
      {
        id: 'rev-nc-1',
        author: 'Daniel R.',
        date: '2026-11-18',
        verifiedProof: true,
        humanChecked: true,
        text: 'Transparent billing down to the cent, fast provisioning, and support answered a weekend DNS migration ticket within twelve minutes.',
        ratings: {
          asAdvertised: 10,
          refundHandling: 9,
          transparency: 10,
          businessLongevity: 9,
          deliverySpeed: 10,
          behaviorTowardCustomer: 9,
          valueForMoney: 9,
          afterSaleSupport: 9,
          checkoutExperience: 9,
          whatOthersSay: 9,
        },
        redFlags: [],
        evidenceLabel: 'Invoice #NS-88412 checked',
        businessReply: null,
      },
      {
        id: 'rev-nc-2',
        author: 'Priya K.',
        date: '2026-10-29',
        verifiedProof: true,
        humanChecked: true,
        text: 'Canceled an unused staging node mid-cycle and received a prorated refund without having to argue with retention scripts.',
        ratings: {
          asAdvertised: 9,
          refundHandling: 10,
          transparency: 10,
          businessLongevity: 9,
          deliverySpeed: 9,
          behaviorTowardCustomer: 9,
          valueForMoney: 9,
          afterSaleSupport: 9,
          checkoutExperience: 10,
          whatOthersSay: 9,
        },
        redFlags: [],
        evidenceLabel: 'Refund receipt checked',
        businessReply: null,
      },
    ],
  },
  {
    id: 'kestrel-nomad-pack',
    name: 'Kestrel Nomad',
    scope: 'products',
    subtitle: 'Travel & Carry Gear',
    domain: 'kestrelnomad.com',
    monogram: 'KN',
    monogramTheme: 'navy',
    verified: true,
    reviewsCount: 286,
    verifiedProofPct: 98,
    activeYears: '4 yrs',
    reviews: [
      {
        id: 'rev-kn-1',
        author: 'Hannah M.',
        date: '2026-11-12',
        verifiedProof: true,
        humanChecked: true,
        text: 'Stitching and waterproof zippers match the product spec sheet. Shipping took four days longer than estimated, but support sent tracking updates proactively.',
        ratings: {
          asAdvertised: 9,
          refundHandling: 9,
          transparency: 9,
          businessLongevity: 8,
          deliverySpeed: 7,
          behaviorTowardCustomer: 9,
          valueForMoney: 9,
          afterSaleSupport: 9,
          checkoutExperience: 9,
          whatOthersSay: 9,
        },
        redFlags: [],
        evidenceLabel: 'Order receipt & delivery photo checked',
        businessReply: null,
      },
      {
        id: 'rev-kn-2',
        author: 'Tariq A.',
        date: '2026-10-04',
        verifiedProof: true,
        humanChecked: true,
        text: 'Durable 35L carry-on that actually fits under-seat sizing. Checkout was clean with zero surprise duties.',
        ratings: {
          asAdvertised: 9,
          refundHandling: 8,
          transparency: 9,
          businessLongevity: 8,
          deliverySpeed: 8,
          behaviorTowardCustomer: 9,
          valueForMoney: 9,
          afterSaleSupport: 9,
          checkoutExperience: 9,
          whatOthersSay: 9,
        },
        redFlags: [],
        evidenceLabel: 'Purchase receipt checked',
        businessReply: null,
      },
    ],
  },
  {
    id: 'cedaredge-hosting',
    name: 'CedarEdge Hosting',
    scope: 'businesses',
    subtitle: 'Managed Web Hosting',
    domain: 'cedaredgehosting.com',
    monogram: 'CE',
    monogramTheme: 'forest',
    verified: true,
    reviewsCount: 194,
    verifiedProofPct: 96,
    activeYears: '5 yrs',
    reviews: [
      {
        id: 'rev-ce-1',
        author: 'Marcus L.',
        date: '2026-11-05',
        verifiedProof: true,
        humanChecked: true,
        text: 'Solid uptime and helpful engineers, though the backup add-on fee only appeared on the second invoice and took a ticket to waive.',
        ratings: {
          asAdvertised: 8,
          refundHandling: 7,
          transparency: 6,
          businessLongevity: 8,
          deliverySpeed: 8,
          behaviorTowardCustomer: 8,
          valueForMoney: 7,
          afterSaleSupport: 8,
          checkoutExperience: 7,
          whatOthersSay: 8,
        },
        redFlags: ['hidden-fees'],
        evidenceLabel: 'Billing statement #CE-4019 attached',
        businessReply: {
          author: 'CedarEdge Hosting Support',
          date: '2026-11-08',
          text: 'Thank you for flagging this. We refunded the backup add-on charge on Nov 6 and updated our checkout summary so backup pricing appears before renewal.',
        },
      },
      {
        id: 'rev-ce-2',
        author: 'Elena S.',
        date: '2026-09-21',
        verifiedProof: true,
        humanChecked: true,
        text: 'Reliable managed WordPress hosting with fast TTFB. Renewal pricing jumped slightly after year one, which lowered value for money.',
        ratings: {
          asAdvertised: 8,
          refundHandling: 7,
          transparency: 7,
          businessLongevity: 8,
          deliverySpeed: 8,
          behaviorTowardCustomer: 8,
          valueForMoney: 7,
          afterSaleSupport: 8,
          checkoutExperience: 7,
          whatOthersSay: 7,
        },
        redFlags: ['unexpected-price-hike'],
        evidenceLabel: 'Renewal notice screenshot checked',
        businessReply: null,
      },
    ],
  },
];

/**
 * Published scam reports — strictly domain/identifier based.
 * Never store or render brand names or company logos here.
 * @type {readonly ScamReportRecord[]}
 */
export const SCAM_REPORTS = Object.freeze([
  {
    id: 'scam-001',
    identifier: 'fast-yield-vault.example',
    aliases: ['fast-yield-vault.example', 'yield-vault-support', 'fastyieldvault'],
    category: 'Unverified Investment Portal',
    publishedDate: '2026-10-14',
    reportCount: 2,
    status: 'Repeat Report — Published',
    refundOutcome: 'No refund issued',
    summary: 'Two verified transaction proofs submitted. Mediation window expired without response; second report published automatically.',
  },
  {
    id: 'scam-002',
    identifier: 'instant-ticket-resell.example',
    aliases: ['instant-ticket-resell.example', 'ticketresell-wire', 'instant-ticket'],
    category: 'Event Ticket Advance-Fee Fraud',
    publishedDate: '2026-11-02',
    reportCount: 1,
    status: 'Unresolved — Published',
    refundOutcome: 'No refund issued',
    summary: 'Payment proof verified by moderation team. Counterparty declined mediation and failed to deliver valid passes within the resolution window.',
  },
]);
