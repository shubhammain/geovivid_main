'use server';

/**
 * @fileOverview An AI agent that finds direct download links for specific GIS vector data.
 *
 * - getVectorData - A function that takes a country and data type and returns a direct download link.
 * - GetVectorDataInput - The input type for the getVectorData function.
 * - GetVectorDataOutput - The return type for the getVectorData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GetVectorDataInputSchema = z.object({
  country: z.string().describe('The name of the country to find data for.'),
  city: z.string().optional().describe('The optional city or area within the country to narrow the search.'),
  dataType: z.string().describe('The type of data to find (e.g., "building footprints", "road network", "rivers", "points of interest").'),
});

export type GetVectorDataInput = z.infer<typeof GetVectorDataInputSchema>;

const GetVectorDataOutputSchema = z.object({
  description: z.string().describe('A brief description of the found dataset or query.'),
  downloadUrl: z.string().url().describe('The direct download or query URL for the data.'),
  format: z.string().describe('The format of the data (e.g., Shapefile, GeoJSON, KML, Overpass Query).'),
  source: z.string().describe('The original source or portal of the data (e.g., Overpass Turbo, Humanitarian Data Exchange).'),
});

export type GetVectorDataOutput = z.infer<typeof GetVectorDataOutputSchema>;

export async function getVectorData(input: GetVectorDataInput): Promise<GetVectorDataOutput> {
  return getVectorDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getVectorDataPrompt',
  input: { schema: GetVectorDataInputSchema },
  output: { schema: GetVectorDataOutputSchema },
  prompt: `You are an expert GIS data sourcing agent. Your task is to act as a query builder for a user wanting to find specific vector data for a given location.

**User Request:**
- **Country:** "{{country}}"
- **City/Area:** "{{#if city}}{{city}}{{else}}Any{{/if}}"
- **Data Type:** "{{dataType}}"

**Your Instructions:**

1.  **Analyze the Data Type:** First, determine if the requested 'dataType' is something commonly available on OpenStreetMap (OSM).
    -   **Common OSM Data:** "building footprints", "buildings", "roads", "road network", "points of interest", "pois", "rivers", "waterways", "parks", "amenities", "shops", "restaurants", "schools", "hospitals".
    -   **If it's common OSM data, your primary goal is to generate a URL for Overpass Turbo.**

2.  **Generate Overpass Turbo URL (if applicable):**
    -   Construct a URL that opens Overpass Turbo with a pre-filled query.
    -   The query should search for the requested 'dataType' within the specified 'country' and 'city' (if provided).
    -   **URL Format:** \`https://overpass-turbo.eu/?Q=...[URL-encoded Overpass QL query]...\`
    -   **Example Overpass QL for "buildings in Paris, France":** \`[out:json];area["name:en"="France"]->.country;area["name:en"="Paris"](area.country)->.city;(way["building"](area.city);relation["building"](area.city););out geom;\`
    -   Set the 'source' to "Overpass Turbo".
    -   Set the 'format' to "Overpass Query".
    -   Set the 'description' to explain that this link opens a query builder to download the data from OSM.

3.  **Find a Direct Download Link (if not suitable for Overpass):**
    -   If the 'dataType' is more specialized (e.g., "geology", "soil type", "administrative boundaries level 2", "official land parcels"), search for a direct download link from a reputable source (government portals, humanitarian exchanges like HDX, academic sources).
    -   **CRUCIAL:** You MUST verify the link is active and points directly to a downloadable file (.zip, .geojson, .shp, .kml). **Do not provide a link to a generic portal homepage or a page that results in a 404 error.**
    -   Fill out the 'source', 'format', and 'description' fields accurately based on what you find.

4.  **Error Handling:** If you cannot find a reliable source for either an Overpass query or a direct download, you must throw an error. Do not invent a URL.

Analyze the user's request and provide the single best, most reliable result.`,
});

const getVectorDataFlow = ai.defineFlow(
  {
    name: 'getVectorDataFlow',
    inputSchema: GetVectorDataInputSchema,
    outputSchema: GetVectorDataOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Could not find a downloadable file or construct a valid query for the specified data type.');
    }
    return output;
  }
);
