import { generateMockDocuments } from './seed.ts';
import { processDocument } from '../lib/rules/index.ts';

const rawDocuments = generateMockDocuments();
export const mockDocuments = rawDocuments.map(processDocument);

// Made with Bob
