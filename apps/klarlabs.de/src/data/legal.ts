/**
 * The operator's legal details for the Impressum and the privacy policy.
 *
 * Values set here were provided by the owner (December 2026).
 *
 * TODO(owner): every field below without a `value` is legal data only the
 * owner can supply. Until it is set, the page shows a visible "To be provided
 * by the owner" placeholder in its place, and the build lists it as a warning.
 * Nothing here is filled in by assumption. Have the final texts checked
 * before the pages go live.
 */

import { studio } from './portfolio';

export interface OwnerField {
  /** What the value is, shown in the placeholder while it is missing. */
  label: string;
  value?: string;
  /** Required by law for this site, or only when it applies. */
  required: boolean;
  /** The owner confirmed it does not apply: the page leaves it out entirely. */
  notApplicable?: boolean;
}

const field = (label: string, required = true, value?: string): OwnerField => ({ label, required, value });

/** An optional field the owner confirmed does not apply. */
const notApplicable = (label: string): OwnerField => ({ label, required: false, notApplicable: true });

/** Provider identification under § 5 DDG. */
export const operator = {
  name: field('Full name of the operator (or company name with its legal form and its representative)', true, 'Felix Geelhaar'),
  street: field('Street and house number of a serviceable address (no P.O. box)', true, 'Oetztaler Straße 6A'),
  postalCodeCity: field('Postal code and city', true, '81373 München'),
  country: field('Country', true, 'Germany'),
  email: field('Contact email', true, studio.contactEmail),
  // Owner: a contact form instead of a phone number, as the second fast way to
  // reach the operator besides email (apps/klarlabs-site-contact).
  contactForm: field('Contact form, as a second direct and fast way to reach you besides email', true, '/contact/'),
  // Owner: no commercial register entry.
  register: notApplicable('Register court and register number, if registered in a commercial register'),
  // Owner: no VAT identification number.
  vatId: notApplicable('VAT identification number (USt-IdNr.) under § 27a UStG, if one has been issued'),
  /** § 18 Abs. 2 MStV applies to the journalistic-editorial content under /writing/. */
  editorialResponsible: field('Person responsible for editorial content under § 18 Abs. 2 MStV, with address', true, 'Felix Geelhaar, Oetztaler Straße 6A, 81373 München, Germany'),
};

/** Facts about how klarlabs.de is hosted, for the privacy policy. */
export const hosting = {
  provider: field('Hosting provider: name and address of the company that runs the servers', true, 'Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen, Germany'),
  // Owner, verified with hcloud: two nodes in hel1, one in fsn1.
  location: field('Where the servers are located (country)', true, 'Germany (Falkenstein) and Finland (Helsinki), both in the EU'),
  // Owner, verified on the cluster: nginx logs to stdout, node logs are
  // size-rotated, Loki (self-hosted, same cluster) deletes after 14 days,
  // Traefik keeps no access log. Owner decision: addresses are shortened
  // before they are logged (nginx.conf, checked by test/nginx.test.mjs).
  logRetention: field(
    'Whether web server access logs are stored, and for how long',
    true,
    'Each request is logged with a shortened IP address, the time, the URL requested, the response status, the referring page and your user agent. The address is shortened before it is written: the last part of an IPv4 address is set to zero, and an IPv6 address keeps only its first 48 bits, so the log does not contain your full address. The logs are kept for up to 14 days: on the cluster nodes until they are rotated out by size, and in a self-hosted log store (Loki) on the same Hetzner servers, which deletes them after 14 days. The load balancer in front of the site (Traefik) keeps no access log.',
  ),
  // Owner: concluded with Hetzner on 2026-12-06, covering hosting and Hetzner mail.
  processingAgreement: field(
    'Whether a data processing agreement (Art. 28 GDPR) is in place with the hosting provider',
    true,
    'In place with Hetzner Online GmbH under Art. 28 GDPR since 6 December 2026, covering hosting and the Hetzner mail service.',
  ),
  emailProvider: field('Email provider that receives mail sent to the contact address: name and country', true, 'Hetzner Online GmbH, Germany'),
};

/** The date the privacy policy takes effect. Owner: the deploy date of the contact form. */
export const privacyEffectiveDate = field('Effective date of this privacy policy', true, '29 December 2026');

const all: OwnerField[] = [...Object.values(operator), ...Object.values(hosting), privacyEffectiveDate];

/** Every field the owner still has to fill in, for the build warning. */
export const missingOwnerFields = (): OwnerField[] => all.filter((f) => !f.value && !f.notApplicable);

let warned = false;

/** Lists the missing fields once per build, so they cannot go unnoticed. */
export const warnMissingOwnerFields = (): void => {
  const missing = missingOwnerFields();
  if (warned || missing.length === 0) return;
  warned = true;
  console.warn(
    `\n[legal] ${missing.length} owner field(s) in src/data/legal.ts are not set yet; the Impressum and Privacy pages show placeholders:\n` +
      missing.map((f) => `  - ${f.label}${f.required ? '' : ' (only if it applies)'}`).join('\n'),
  );
};
