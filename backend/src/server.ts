import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import importRoutes from './routes/importRoutes';

// Force dotenv to override variables that might be cached by nodemon
dotenv.config({ override: true });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/import', importRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.send('AI CSV Importer API is running...');
});

// Only listen on the port if not running in Vercel Serverless environment
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

// Export the app for Vercel Serverless Functions
export default app;
