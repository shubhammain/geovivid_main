'use server';

import { getSolutionDetails, GetSolutionDetailsInput } from '@/ai/flows/get-solution-details';
import { getGisData, GetGisDataInput } from '@/ai/flows/get-gis-data';
import { getVectorData, GetVectorDataInput } from '@/ai/flows/get-vector-data';
import { getCities, GetCitiesInput } from '@/ai/flows/get-cities';
import { z } from 'zod';
import { Resend } from 'resend';

// NOTE: The Resend client is initialized conditionally inside the action.

export async function getSolutionDetailsAction(input: GetSolutionDetailsInput) {
  try {
    const data = await getSolutionDetails(input);
    return { data };
  } catch (e: any) {
    console.error(e);
    return { error: e.message || 'An unknown error occurred while find a solution.' };
  }
}

export async function getGisDataAction(input: GetGisDataInput) {
    try {
      const data = await getGisData(input);
      return { data };
    } catch (e: any) {
      console.error(e);
      return { error: e.message || 'An unknown error occurred while fetching GIS data.' };
    }
}

export async function getVectorDataAction(input: GetVectorDataInput) {
    try {
        const data = await getVectorData(input);
        return { data };
    } catch (e: any)
    {
        console.error(e);
        return { error: e.message || 'An unknown error occurred while fetching the data.' };
    }
}

export async function getCitiesAction(input: GetCitiesInput) {
    try {
        const data = await getCities(input);
        return { data };
    } catch (e: any)
    {
        console.error(e);
        return { error: e.message || 'An unknown error occurred while fetching cities.' };
    }
}

type ContactState = {
  success: boolean;
  error: string | null;
  fieldErrors: Partial<Record<'name' | 'email' | 'company' | 'message', string[]>> | null;
};

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  email: z.string().email('Please enter a valid email address.'),
  company: z.preprocess(v => (v == null || v === '' ? undefined : String(v)), z.string().trim().optional()),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.'),
});

export async function submitContactFormAction(
  _prevState: ContactState,              // <-- required by useActionState
  formData: FormData                     // <-- real FormData
): Promise<ContactState> {
  const parsed = contactSchema.safeParse({
    name: String(formData.get('name') ?? ''),
    email: String(formData.get('email') ?? ''),
    company: formData.get('company'),
    message: String(formData.get('message') ?? ''),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: null, // no global toast for validation errors
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const domain = process.env.RESEND_DOMAIN;
  const recipients = (process.env.CONTACT_EMAILS ?? '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  if (!apiKey || !domain || recipients.length === 0) {
    console.error('Missing email config. Set RESEND_API_KEY, RESEND_DOMAIN and CONTACT_EMAILS.');
    return { success: false, error: 'Server configuration error. Could not send email.', fieldErrors: null };
  }

  const { name, email, company, message } = parsed.data;
  const resend = new Resend(apiKey);
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  try {
    await resend.emails.send({
      from: `Geovivid Contact Form <noreply@${domain}>`,
      to: recipients, // string[]
      reply_to: email,
      subject: `New Contact Form Submission from ${name}`,
      html: `
        <h1>New Contact Submission</h1>
        <p><strong>Name:</strong> ${esc(name)}</p>
        <p><strong>Email:</strong> ${esc(email)}</p>
        <p><strong>Company:</strong> ${company ? esc(company) : 'Not provided'}</p>
        <hr />
        <p><strong>Message:</strong></p>
        <p>${esc(message).replace(/\n/g, '<br/>')}</p>
      `,
    });

    return { success: true, error: null, fieldErrors: null };
  } catch (e) {
    console.error('Error sending email:', e);
    return { success: false, error: 'There was an error sending your message. Please try again later.', fieldErrors: null };
  }
}
