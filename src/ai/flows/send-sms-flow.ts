
'use server';
/**
 * @fileOverview A flow for making an emergency voice call using Twilio.
 * 
 * - sendEmergencyCall - A function that initiates a voice call with emergency details.
 * - SendEmergencyCallInput - The input type for the sendEmergencyCall function.
 * - SendEmergencyCallOutput - The return type for the sendEmergencyCall function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { Twilio } from 'twilio';

const SendEmergencyCallInputSchema = z.object({
  latitude: z.number().describe('The latitude of the emergency location.'),
  longitude: z.number().describe('The longitude of the emergency location.'),
  type: z.string().describe('The type of emergency.'),
  details: z.string().optional().describe('Additional details about the emergency.'),
});
export type SendEmergencyCallInput = z.infer<typeof SendEmergencyCallInputSchema>;

const SendEmergencyCallOutputSchema = z.object({
  success: z.boolean(),
  callSid: z.string().optional(),
  error: z.string().optional(),
});
export type SendEmergencyCallOutput = z.infer<typeof SendEmergencyCallOutputSchema>;

// Exported wrapper function to be called from the frontend
export async function sendEmergencyCall(input: SendEmergencyCallInput): Promise<SendEmergencyCallOutput> {
  return sendEmergencyCallFlow(input);
}

const sendEmergencyCallFlow = ai.defineFlow(
  {
    name: 'sendEmergencyCallFlow',
    inputSchema: SendEmergencyCallInputSchema,
    outputSchema: SendEmergencyCallOutputSchema,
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

    let messageToSay = `Emergency alert. Type of emergency is ${type}. Location is latitude ${latitude.toFixed(5)}, longitude ${longitude.toFixed(5)}.`;
    if (details) {
        messageToSay += ` Additional details provided: ${details}.`;
    }
    messageToSay += ` Repeating. ${messageToSay}`;

    const twiml = `<Response><Say>${messageToSay}</Say></Response>`;

    try {
      const call = await client.calls.create({
        twiml: twiml,
        to: toNumber,
        from: fromNumber,
      });
      console.log('Call initiated successfully. SID:', call.sid);
      return { success: true, callSid: call.sid };
    } catch (error: any) {
      console.error('Failed to initiate call:', error);
      return { success: false, error: error.message };
    }
  }
);
