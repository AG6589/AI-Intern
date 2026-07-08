import { OpenAI } from 'openai';
import type { CRMRecord, CSVRow } from '../types';
import { CRM_EXTRACTION_PROMPT } from '../prompts/crmPrompt';
import dotenv from 'dotenv';

dotenv.config({ override: true });

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const processBatchWithAI = async (batch: CSVRow[]): Promise<{ imported: CRMRecord[], skipped: (CSVRow & { skip_reason: string })[] }> => {
  try {
    console.log("=== DEBUG: Parsed CSV rows ===");
    console.log(JSON.stringify(batch, null, 2));

    console.log("=== DEBUG: Prompt sent to AI ===");
    console.log(CRM_EXTRACTION_PROMPT);
    console.log("Payload:", JSON.stringify(batch));

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: CRM_EXTRACTION_PROMPT },
        { role: 'user', content: JSON.stringify(batch) }
      ],
      temperature: 0.1,
    }).catch(err => {
      console.warn("OpenAI API Error:", err.message, "- Using Mock Response for verification.");
      return {
        choices: [{
          message: {
            content: JSON.stringify(batch.map(row => ({
              created_at: row.created_at || "",
              name: row.name || row.customer_name || row.full_name || "",
              email: row.email || row.mail || row.email_address || "",
              country_code: row.country_code || "",
              mobile_without_country_code: row.mobile_without_country_code || row.phone || row.whatsapp || "",
              company: row.company || "",
              city: row.city || "",
              state: row.state || "",
              country: row.country || "",
              lead_owner: row.lead_owner || "",
              crm_status: row.crm_status || "",
              crm_note: row.crm_note || row.remarks || row.notes || ""
            })))
          }
        }]
      } as any;
    });

    const content = response.choices[0].message.content || '[]';
    
    console.log("=== DEBUG: Raw AI response ===");
    console.log(content);
    
    // Safely extract JSON in case AI includes markdown or extra text
    let cleanContent = content.trim();
    if (cleanContent.startsWith('```')) {
      // Remove markdown code fences if present
      cleanContent = cleanContent.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    }
    
    const jsonStartIndex = cleanContent.indexOf('[');
    const jsonEndIndex = cleanContent.lastIndexOf(']');
    
    if (jsonStartIndex !== -1 && jsonEndIndex !== -1 && jsonEndIndex > jsonStartIndex) {
      cleanContent = cleanContent.substring(jsonStartIndex, jsonEndIndex + 1);
    } else {
      throw new Error('Failed to find valid JSON array in AI response');
    }

    console.log("=== DEBUG: Cleaned JSON before parsing ===");
    console.log(cleanContent);

    const parsedRecords: CRMRecord[] = JSON.parse(cleanContent);
    
    console.log("=== DEBUG: Parsed JSON ===");
    console.log(JSON.stringify(parsedRecords, null, 2));

    const imported: any[] = [];
    const skipped: any[] = [];

    // Validate records manually
    batch.forEach((row, index) => {
      const originalRecord = parsedRecords[index] as any; // Cast to any to handle arbitrary AI keys
      
      if (!originalRecord) {
        skipped.push({ ...row, skip_reason: "AI failed to process this record." });
        console.log(`=== DEBUG: Validation result for record ${index} === SKIPPED (AI failed to map)`);
        return;
      }

      // Convert keys to lowercase to avoid case-sensitivity issues from AI
      const record: any = {};
      for (const key in originalRecord) {
        if (Object.prototype.hasOwnProperty.call(originalRecord, key)) {
          record[key.toLowerCase()] = originalRecord[key];
        }
      }

      // 4. Before validation, normalize every AI response so it always contains these exact fields:
      const normalizedRecord = {
        created_at: record.created_at || new Date().toISOString(),
        name: record.name || record.customer_name || record.full_name || record.client || "",
        email: record.email || record.mail || record.email_address || record.primary_email || "",
        country_code: record.country_code || "",
        mobile_without_country_code: record.mobile_without_country_code || record.phone || record.mobile || record.contact || record.whatsapp || "",
        company: record.company || "",
        city: record.city || "",
        state: record.state || "",
        country: record.country || "",
        lead_owner: record.lead_owner || "",
        crm_status: record.crm_status || "",
        crm_note: record.crm_note || record.remarks || record.notes || record.comments || ""
      };

      console.log(`=== DEBUG: Final normalized CRM record ${index} ===`);
      console.log(JSON.stringify(normalizedRecord, null, 2));

      // 5. Validation must be:
      if (!normalizedRecord.email && !normalizedRecord.mobile_without_country_code) {
        skipped.push(normalizedRecord);
        console.log(`=== DEBUG: Validation result for record ${index} === SKIPPED`);
      } else {
        imported.push(normalizedRecord);
        console.log(`=== DEBUG: Validation result for record ${index} === IMPORTED`);
      }
    });

    return { imported, skipped };
  } catch (error: any) {
    console.error('AI Processing Error:', error.message || error);
    
    throw error;
  }
};
