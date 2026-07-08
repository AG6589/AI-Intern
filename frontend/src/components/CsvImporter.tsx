"use client";

import { useState } from 'react';
import StepUpload from './StepUpload';
import StepPreview from './StepPreview';
import StepProgress from './StepProgress';
import StepResult from './StepResult';
import { Card } from './ui/card';
import { toast } from 'sonner';

export type Step = 'UPLOAD' | 'PREVIEW' | 'PROGRESS' | 'RESULT';

export default function CsvImporter() {
  const [currentStep, setCurrentStep] = useState<Step>('UPLOAD');
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [result, setResult] = useState<any>(null);

  const handleFileUpload = (file: File, data: any[], cols: string[]) => {
    setFile(file);
    setParsedData(data);
    setColumns(cols);
    setCurrentStep('PREVIEW');
  };

  const handleConfirm = () => {
    setCurrentStep('PROGRESS');
  };

  const handleSuccess = (data: any) => {
    setResult(data);
    setCurrentStep('RESULT');
    toast.success('Import completed successfully!');
  };

  const handleError = (error: string) => {
    toast.error(error);
    setCurrentStep('PREVIEW');
  };

  const handleReset = () => {
    setFile(null);
    setParsedData([]);
    setColumns([]);
    setResult(null);
    setCurrentStep('UPLOAD');
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-4 text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">
          Intelligent CSV Importer
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Upload any CSV file. Our AI will automatically map your columns to the GrowEasy CRM schema.
        </p>
      </div>

      <Card className="p-6 md:p-10 shadow-xl border-border/50 bg-card/50 backdrop-blur-sm transition-all duration-500">
        {currentStep === 'UPLOAD' && <StepUpload onUpload={handleFileUpload} />}
        {currentStep === 'PREVIEW' && (
          <StepPreview 
            data={parsedData} 
            columns={columns} 
            onConfirm={handleConfirm} 
            onCancel={handleReset} 
          />
        )}
        {currentStep === 'PROGRESS' && (
          <StepProgress 
            file={file} 
            onSuccess={handleSuccess} 
            onError={handleError} 
          />
        )}
        {currentStep === 'RESULT' && (
          <StepResult 
            result={result} 
            onReset={handleReset} 
          />
        )}
      </Card>
    </div>
  );
}
