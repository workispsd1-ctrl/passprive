/** Figma "Feedback topics" — in order. */
export const FEEDBACK_TOPICS = ['App experience', 'Bookings', 'Offers & benefits', 'Other'] as const
export type FeedbackTopic = (typeof FEEDBACK_TOPICS)[number]

/** "0 / 1,000 characters" */
export const FEEDBACK_MAX = 1000

/** Shown beside the stars once one is picked (Figma: 4 → "Good"). */
export const RATING_LABELS = ['Poor', 'Fair', 'Okay', 'Good', 'Excellent'] as const

/** The `feedback` table has one text column, so topic / rating / consent go in as labelled lines above the message. */
export function formatFeedbackMessage(f: { topic: FeedbackTopic; rating: number | null; message: string; contact: boolean; contactVia: string | null }) {
  const lines = [`Topic: ${f.topic}`]
  if (f.rating != null) lines.push(`Rating: ${f.rating}/5`)
  lines.push(`Can contact: ${f.contact ? `yes${f.contactVia ? ` (${f.contactVia})` : ''}` : 'no'}`)
  return `${lines.join('\n')}\n\n${f.message.trim()}`
}
