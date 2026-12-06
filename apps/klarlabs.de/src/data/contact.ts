/**
 * The contact form's field limits. The mail service enforces the same ones
 * (apps/klarlabs-site-contact/submission.go); the form's attributes only
 * spare a round trip.
 */
export const contactLimits = {
  name: 100,
  email: 254,
  messageMin: 10,
  messageMax: 5000,
} as const;

export type ContactOutcome = 'sent' | 'invalid' | 'limited' | 'failed';

/** What a visitor reads after each outcome, on /contact/<outcome>/. */
export const contactResults: Record<ContactOutcome, { title: string; text: string; retry: boolean }> = {
  sent: {
    title: 'Message sent',
    text: 'Thank you. Your message is on its way, and we will answer you by email.',
    retry: false,
  },
  invalid: {
    title: 'Message not sent',
    text: `The message could not be sent because a field was missing or not valid. Please enter your name, a valid email address and a message of ${contactLimits.messageMin} to ${contactLimits.messageMax} characters.`,
    retry: true,
  },
  limited: {
    title: 'Too many messages',
    text: 'Too many messages were sent from your address in the last hour. Please try again later, or write to us by email.',
    retry: true,
  },
  failed: {
    title: 'Message not sent',
    text: 'Your message could not be delivered because of a problem on our side. Please write to us by email instead.',
    retry: true,
  },
};
