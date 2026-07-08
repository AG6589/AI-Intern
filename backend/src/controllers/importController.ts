import { Request, Response } from 'express';
import { parseCSVBuffer } from '../services/csvService';
import { processInBatches } from '../utils/batchHelper';

export const importCSV = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      res.status(500).json({ error: 'Server configuration error: Please set a valid OpenAI API Key in backend/.env' });
      return;
    }

    // 1. Parse the CSV
    const rows = await parseCSVBuffer(req.file.buffer);

    if (rows.length === 0) {
      res.status(400).json({ error: 'Uploaded CSV is empty or malformed' });
      return;
    }

    // 2. Process in batches with AI
    const result = await processInBatches(rows);

    console.log(`=== DEBUG: Final imported/skipped counts ===`);
    console.log(`Imported: ${result.totalImported}, Skipped: ${result.totalSkipped}`);

    res.status(200).json({
      message: 'Processing completed',
      ...result,
    });
  } catch (error: any) {
    console.error('Import Error:', error);
    res.status(500).json({ error: error.message || 'Failed to process CSV' });
  }
};
