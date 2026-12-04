import { z } from 'zod';

export const vipHistorySchema = z.object({
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), // assistant turns are display-only and dropped server-side content: z.string().trim().min(1).max(6000) })).min(1).max(80),
}).refine(data => data.messages.at(-1)?.role === 'user', 'Une question est nécessaire.');
export type VipMessage = z.infer<typeof vipHistorySchema>['messages'][number];
export const contactDraftSchema = z.object({ subject: z.string().trim().min(1).max(150), body: z.string().trim().min(1).max(6000) });
export type ContactDraft = z.infer<typeof contactDraftSchema>;

export const CONTACT_EMAIL = 'benjseptun100@gmail.com';
export function contactEmail(): string | null { return CONTACT_EMAIL; }
export function contactHref(draft: ContactDraft): string | null {
  const email = contactEmail();
  return email ? `mailto:${email}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}` : null;
}