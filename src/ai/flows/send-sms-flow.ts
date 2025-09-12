
'use server';
/**
 * @fileOverview A flow for sending an SMS message using Twilio.
 * 
 * - sendSms - A function that sends an SMS with emergency details.
 * - SendSmsInput - The input type for the sendSms function.
 * - SendSmsOutput - The return type for the sendSms function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { Twilio } from 'twilio';

const SendSmsInputSchema = z.object({
  latitude: z.number().describe('The latitude of the emergency location.'),
  longitude: z.number().describe('The longitude of the emergency location.'),
  type: z.string().describe('The type of emergency.'),
  details: z.string().optional().describe('Additional details about the emergency.'),
});
export type SendSmsInput = z.infer<typeof SendSmsInputSchema>;

const SendSmsOutputSchema = z.object({
  success: z.boolean(),
  messageSid: z.string().optional(),
  error: z.string().optional(),
});
export type SendSmsOutput = z.infer<typeof SendSmsOutputSchema>;

// Exported wrapper function to be called from the frontend
export async function sendSms(input: SendSmsInput): Promise<SendSmsOutput> {
  return sendSmsFlow(input);
}

const sendSmsFlow = ai.defineFlow(
  {
    name: 'sendSmsFlow',
    inputSchema: SendSmsInputSchema,
    outputSchema: SendSmsOutputSchema,
  },
  async (input) => {
    const { latitude, longitude, type, details } = input;
    
    // IMPORTANT: Ensure these environment variables are set in a .env.local file
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;
    const toNumber = process.env.EMERGENCY_DESTINATION_NUMBER;

    if (!accountSid || !authToken || !fromNumber || !toNumber) {
      const errorMsg = 'Twilio credentials or phone numbers are not configured in environment variables.';
      console.error(errorMsg);
      return { success: false, error: errorMsg };
    }

    const client = new Twilio(accountSid, authToken);

    let messageBody = `🚨 Emergency at ${latitude}, ${longitude} - ${type}`;
    if (details) {
        messageBody += `\nDetails: ${details}`;
    }

    try {
      const message = await client.messages.create({
        body: messageBody,
        from: fromNumber,
        to: toNumber,
      });
      console.log('SMS sent successfully. SID:', message.sid);
      return { success: true, messageSid: message.sid };
    } catch (error: any) {
      console.error('Failed to send SMS:', error);
      return { success: false, error: error.message };
    }
  }
);
