import { z } from 'zod';

/** Account verification (email/phone OTP) — Day-1 MVP, modeled on Twilio. Mock. */
export const OtpChannelSchema = z.enum(['email', 'sms']);
export type OtpChannel = z.infer<typeof OtpChannelSchema>;

export const OtpChallengeSchema = z.object({
  id: z.string(),
  channel: OtpChannelSchema,
  destination: z.string(), // email or msisdn
  status: z.enum(['sent', 'verified', 'expired']),
  expiresAt: z.string(),
});
export type OtpChallenge = z.infer<typeof OtpChallengeSchema>;

/**
 * eSIM activation payload — the data behind the QR a subscriber scans (Day-1).
 * `lpaString` is the standard SGP.22 activation code (LPA:1$smdp$matchingId)
 * an eSIM provider (e.g. Workz/Thales) would issue. Mock values here.
 */
export const ActivationQrSchema = z.object({
  iccid: z.string(),
  eid: z.string(),
  smdpAddress: z.string(),
  matchingId: z.string(),
  lpaString: z.string(),
});
export type ActivationQr = z.infer<typeof ActivationQrSchema>;
