'use server';

import { config } from 'dotenv';
config();

import '@/ai/flows/get-solution-details.ts';
import '@/ai/flows/get-gis-data.ts';
import '@/ai/flows/get-vector-data.ts';
import '@/ai/flows/get-cities.ts';
