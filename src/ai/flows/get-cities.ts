'use server';

/**
 * @fileOverview An AI agent that finds a list of major cities for a given country.
 *
 * - getCities - A function that takes a country name and returns a list of its major cities.
 * - GetCitiesInput - The input type for the getCities function.
 * - GetCitiesOutput - The return type for the getCities function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GetCitiesInputSchema = z.object({
  country: z.string().describe('The name of the country to find cities for.'),
});

export type GetCitiesInput = z.infer<typeof GetCitiesInputSchema>;

const GetCitiesOutputSchema = z.object({
  cities: z.array(z.string()).describe('A list of up to 30 major cities in the specified country.'),
});

export type GetCitiesOutput = z.infer<typeof GetCitiesOutputSchema>;

export async function getCities(input: GetCitiesInput): Promise<GetCitiesOutput> {
  return getCitiesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getCitiesPrompt',
  input: { schema: GetCitiesInputSchema },
  output: { schema: GetCitiesOutputSchema },
  prompt: `You are a geographer. A user has requested a list of major cities for a specific country: "{{{country}}}".

Your task is to provide a list of the top 30 most populous or significant cities for that country. The list should be sorted alphabetically.
`,
});

const getCitiesFlow = ai.defineFlow(
  {
    name: 'getCitiesFlow',
    inputSchema: GetCitiesInputSchema,
    outputSchema: GetCitiesOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    
    if (!output) {
      return {
        cities: [],
      };
    }
    
    return output;
  }
);
