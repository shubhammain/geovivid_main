'use server';

/**
 * @fileOverview An AI agent that provides detailed geospatial solutions based on user requirements.
 *
 * - getSolutionDetails - A function that takes a user's requirement and returns a detailed solution.
 * - GetSolutionDetailsInput - The input type for the getSolutionDetails function.
 * - GetSolutionDetailsOutput - The return type for the getSolutionDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { Sector } from '@/lib/sectors';
import { sectors } from '@/lib/sectors';

const GetSolutionDetailsInputSchema = z.object({
  requirement: z.string().describe('The user\'s requirement or problem description.'),
  sectors: z.array(z.string()).describe('List of available sectors.'),
});

export type GetSolutionDetailsInput = z.infer<typeof GetSolutionDetailsInputSchema>;

const GetSolutionDetailsOutputSchema = z.object({
  recommendedSector: z.string().describe('The most relevant sector for the user\'s requirement.'),
  solutionTitle: z.string().describe('A concise title for the proposed solution.'),
  detailedSolution: z
    .string()
    .describe(
      'A detailed, step-by-step explanation of the solution GeoVivid can provide. Use markdown for formatting, including headings, lists, and bold text.'
    ),
  relevantServices: z
    .array(z.string())
    .describe(
      'A list of specific services from the recommended sector that apply to this solution.'
    ),
});

export type GetSolutionDetailsOutput = z.infer<typeof GetSolutionDetailsOutputSchema>;

export async function getSolutionDetails(
  input: GetSolutionDetailsInput
): Promise<GetSolutionDetailsOutput> {
  return getSolutionDetailsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getSolutionDetailsPrompt',
  input: {schema: GetSolutionDetailsInputSchema},
  output: {schema: GetSolutionDetailsOutputSchema},
  prompt: `You are an expert GIS solutions architect at a company called Geovivid. A potential client has described their requirement. Your task is to analyze their need, identify the most relevant service sector, and propose a detailed, compelling solution.

Client Requirement: "{{{requirement}}}"

Available Service Sectors:
{{#each sectors}}
- {{{this}}}
{{/each}}

Based on the client's requirement and the available sectors, provide a detailed response. The response should:
1.  Identify the single most appropriate "recommendedSector" from the list.
2.  Create a "solutionTitle" that is clear and compelling.
3.  Write a "detailedSolution" in Markdown format. This should be comprehensive, explaining how Geovivid would tackle the problem. Explain the benefits and outcomes. Be professional and persuasive. Use headings, bullet points, and bold text to structure the information clearly.
4.  List the "relevantServices" from the chosen sector that would be used to implement the solution.
`,
});

const getSolutionDetailsFlow = ai.defineFlow(
  {
    name: 'getSolutionDetailsFlow',
    inputSchema: GetSolutionDetailsInputSchema,
    outputSchema: GetSolutionDetailsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
