'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a service report for a specified period.
 *
 * It includes the following:
 * - generateServiceReport: An async function that takes a date range as input and returns a service report.
 * - GenerateServiceReportInput: The input type for the generateServiceReport function, defining the start and end dates.
 * - GenerateServiceReportOutput: The output type for the generateServiceReport function, containing the generated report as a string.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateServiceReportInputSchema = z.object({
  startDate: z.string().describe('The start date for the report period (YYYY-MM-DD).'),
  endDate: z.string().describe('The end date for the report period (YYYY-MM-DD).'),
});

export type GenerateServiceReportInput = z.infer<typeof GenerateServiceReportInputSchema>;

const GenerateServiceReportOutputSchema = z.object({
  report: z.string().describe('The generated service report.'),
});

export type GenerateServiceReportOutput = z.infer<typeof GenerateServiceReportOutputSchema>;

export async function generateServiceReport(input: GenerateServiceReportInput): Promise<GenerateServiceReportOutput> {
  return generateServiceReportFlow(input);
}

const generateServiceReportPrompt = ai.definePrompt({
  name: 'generateServiceReportPrompt',
  input: {schema: GenerateServiceReportInputSchema},
  output: {schema: GenerateServiceReportOutputSchema},
  prompt: `You are a report generator for a service company.
  Generate a service report for the period between {{startDate}} and {{endDate}}.
  Include details of services completed, client details, and their statuses within the selected timeframe.
  The report should be comprehensive and easy to understand, so the manager can use it for analysis and decision-making.
  Return the report in a human readable string format.
  `,
});

const generateServiceReportFlow = ai.defineFlow(
  {
    name: 'generateServiceReportFlow',
    inputSchema: GenerateServiceReportInputSchema,
    outputSchema: GenerateServiceReportOutputSchema,
  },
  async input => {
    const {output} = await generateServiceReportPrompt(input);
    return output!;
  }
);
