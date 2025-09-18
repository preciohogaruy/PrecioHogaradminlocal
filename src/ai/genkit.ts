import {configureGenkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = configureGenkit({
  plugins: [googleAI({
    model: 'gemini-1.5-flash-latest'
  })],
  logLevel: 'debug',
  enableTracingAndMetrics: true,
});
