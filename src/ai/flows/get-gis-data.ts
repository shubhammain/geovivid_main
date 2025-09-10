'use server';

/**
 * @fileOverview An AI agent that finds open-source GIS data for a given country.
 *
 * - getGisData - A function that takes a country name and returns a list of GIS data sources.
 * - GetGisDataInput - The input type for the getGisData function.
 * - GetGisDataOutput - The return type for the getGisData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GisDataSourceSchema = z.object({
  name: z.string().describe('The name or title of the dataset or data portal.'),
  description: z.string().describe('A brief description of the data available.'),
  url: z.string().url().describe('The direct URL to access the data portal or dataset.'),
  category: z.string().describe('A relevant category for the data (e.g., Boundaries, Elevation, Environment, Infrastructure).'),
});

const GetGisDataInputSchema = z.object({
  country: z.string().describe('The name of the country to find GIS data for.'),
});

export type GetGisDataInput = z.infer<typeof GetGisDataInputSchema>;

const GetGisDataOutputSchema = z.object({
  country: z.string(),
  dataSources: z.array(GisDataSourceSchema).describe('A list of up to 10 relevant open-source GIS data sources.'),
});

export type GetGisDataOutput = z.infer<typeof GetGisDataOutputSchema>;

export async function getGisData(input: GetGisDataInput): Promise<GetGisDataOutput> {
  return getGisDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getGisDataPrompt',
  input: { schema: GetGisDataInputSchema },
  output: { schema: GetGisDataOutputSchema },
  prompt: `You are a world-class expert in geospatial intelligence and open-source data. A user has requested a list of free and open-source GIS (Geographic Information System) datasets for a specific country.

Your task is to identify and provide a curated list of the most valuable and commonly used open GIS data sources for the specified country: "{{{country}}}".

**Crucially, you must verify that the URLs are currently active and not leading to 404 errors.** Prioritize direct data portals, APIs, or download pages over general information pages.

Please provide a maximum of 10 data sources. For each source, include:
1.  **name**: The official name of the data portal or dataset.
2.  **description**: A concise summary of the types of data it contains (e.g., "Administrative boundaries, roads, and points of interest.").
3.  **url**: The direct, functioning URL to access the data. 
4.  **category**: A relevant category like "National Portal", "Boundaries", "Elevation", "Environment", "Infrastructure", or "Demographics".

Focus on official government portals, reputable international organizations (like the UN or World Bank), and widely recognized open data projects. Avoid obscure, unreliable, or outdated sources.
`,
});

const getGisDataFlow = ai.defineFlow(
  {
    name: 'getGisDataFlow',
    inputSchema: GetGisDataInputSchema,
    outputSchema: GetGisDataOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    
    if (!output) {
      return {
        country: input.country,
        dataSources: [],
      };
    }
    
    const overpassTurboSource = {
        name: 'Overpass Turbo (OpenStreetMap)',
        description: `A powerful data mining tool for OpenStreetMap. Use the query wizard to find any type of OSM data for ${input.country}.`,
        url: `https://overpass-turbo.eu/`,
        category: 'Crowdsourced',
    };

    output.dataSources.unshift(overpassTurboSource);

    return output;
  }
);
