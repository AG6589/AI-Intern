# AI CSV Importer

A full-stack web application designed to intelligently import CSV data into the GrowEasy CRM schema using AI (OpenAI GPT-4o).
It features a modern SaaS design, drag-and-drop upload, local data preview, and backend batch processing with AI mapping.

## Project Overview

The AI CSV Importer solves the problem of importing data from various sources (Facebook Leads, Google Ads, arbitrary spreadsheets) without having to manually map columns. The AI understands the context of the data and dynamically maps it to a strict target CRM schema.

## Architecture

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui, TanStack Table, react-dropzone, PapaParse, React Query.
- **Backend**: Node.js, Express, TypeScript, Multer (for multipart data), csv-parser, OpenAI API.

## Folder Structure

```
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── prompts/
│   │   ├── types/
│   │   └── server.ts
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── lib/
│   │   └── ...
│   └── package.json
└── README.md
```

## Installation & Running Locally

### 1. Clone the repository
\`\`\`bash
git clone <repo_url>
cd <repo_directory>
\`\`\`

### 2. Backend Setup
\`\`\`bash
cd backend
npm install

# Create .env based on .env.example
cp .env.example .env

# Edit .env and add your OpenAI API Key
# OPENAI_API_KEY=sk-...

npm run dev
\`\`\`
The backend will start on \`http://localhost:5000\`.

### 3. Frontend Setup
\`\`\`bash
cd frontend
npm install

# Create .env based on .env.example
cp .env.example .env

npm run dev
\`\`\`
The frontend will start on \`http://localhost:3000\`.

## Environment Variables

### Backend
- \`PORT\`: Port for the Express server (default 5000)
- \`OPENAI_API_KEY\`: Your OpenAI API key for data mapping.

### Frontend
- \`NEXT_PUBLIC_API_URL\`: URL to the backend API (default \`http://localhost:5000/api\`)

## API Documentation

### \`POST /api/import\`
Uploads a CSV file for processing.

**Content-Type**: \`multipart/form-data\`
**Body**: 
- \`file\`: The CSV file

**Response (200 OK)**:
\`\`\`json
{
  "message": "Processing completed",
  "imported": [...mapped CRM records],
  "skipped": [...records that AI skipped],
  "totalImported": 150,
  "totalSkipped": 2
}
\`\`\`

## Future Improvements

- Add WebSockets/SSE for real-time progress updates from backend to frontend.
- Implement streaming parser on backend for massive files (currently loads into memory for batching).
- Store processed jobs in a database (PostgreSQL/MongoDB) for historical tracking.
- Allow user feedback to correct AI mistakes and fine-tune.
- Dockerize both frontend and backend for easy one-click deployment.

## Screenshots

*(Placeholders for screenshots)*
- **Upload Step**: \`screenshot_upload.png\`
- **Preview Step**: \`screenshot_preview.png\`
- **Progress Step**: \`screenshot_progress.png\`
- **Result Step**: \`screenshot_result.png\`
