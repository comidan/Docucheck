import { generateMockDocuments } from './seed.ts';
import { processDocument } from '../lib/rules/index.ts';

const rawDocuments = generateMockDocuments();
export const mockDocuments = rawDocuments.map((doc) => {
  const processed = processDocument(doc);
  return {
    ...processed,
    giorniAttesaVerifica: processed.esitoGlobale === 'warning' ? 3 : undefined,
  };
});

// Made with Bob
