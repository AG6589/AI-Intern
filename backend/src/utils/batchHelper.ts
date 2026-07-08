import { CSVRow, BatchProcessingResult, CRMRecord } from '../types';
import { processBatchWithAI } from '../services/aiService';

const BATCH_SIZE = 50;
const MAX_RETRIES = 3;

export const processInBatches = async (rows: CSVRow[]): Promise<BatchProcessingResult> => {
  const result: BatchProcessingResult = {
    imported: [],
    skipped: [],
    totalImported: 0,
    totalSkipped: 0,
  };

  const batches: CSVRow[][] = [];
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    batches.push(rows.slice(i, i + BATCH_SIZE));
  }

  for (const batch of batches) {
    let attempts = 0;
    let success = false;

    while (attempts < MAX_RETRIES && !success) {
      try {
        const { imported, skipped } = await processBatchWithAI(batch);
        
        result.imported.push(...imported);
        result.skipped.push(...skipped);
        
        result.totalImported += imported.length;
        result.totalSkipped += skipped.length;
        
        success = true;
      } catch (error) {
        attempts++;
        console.warn(`Batch failed, attempt ${attempts} of ${MAX_RETRIES}`);
        if (attempts >= MAX_RETRIES) {
          console.error('Batch failed after 3 retries, skipping entirely.');
          // Entire batch is skipped due to AI failure
          const failedBatch = batch.map(row => ({ ...row, skip_reason: "AI processing failed completely." }));
          result.skipped.push(...failedBatch);
          result.totalSkipped += batch.length;
        }
      }
    }
  }

  return result;
};
