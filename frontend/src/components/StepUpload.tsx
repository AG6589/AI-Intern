"use client";

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';
import { UploadCloud, FileType } from 'lucide-react';
import { toast } from 'sonner';

interface StepUploadProps {
  onUpload: (file: File, data: any[], columns: string[]) => void;
}

export default function StepUpload({ onUpload }: StepUploadProps) {
  const [isParsing, setIsParsing] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      toast.error('Only CSV files are supported.');
      return;
    }

    setIsParsing(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      preview: 100, // Only parse first 100 lines for preview
      complete: (results) => {
        setIsParsing(false);
        if (results.errors.length > 0 && results.data.length === 0) {
          toast.error('Failed to parse CSV file.');
          return;
        }

        const columns = results.meta.fields || [];
        onUpload(file, results.data, columns);
      },
      error: (error) => {
        setIsParsing(false);
        toast.error(`Error reading file: ${error.message}`);
      }
    });
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv']
    },
    maxFiles: 1,
  });

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div
        {...getRootProps()}
        className={`w-full max-w-2xl p-12 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
          isDragActive 
            ? 'border-primary bg-primary/10 scale-105' 
            : 'border-muted-foreground/30 hover:border-primary/50 hover:bg-muted/50'
        }`}
      >
        <input {...getInputProps()} />
        <div className="bg-primary/20 p-4 rounded-full mb-6 text-primary">
          {isParsing ? (
            <FileType className="w-10 h-10 animate-pulse" />
          ) : (
            <UploadCloud className="w-10 h-10" />
          )}
        </div>
        <h3 className="text-2xl font-semibold mb-2">
          {isDragActive ? 'Drop your CSV here' : 'Drag & Drop your CSV'}
        </h3>
        <p className="text-muted-foreground text-center max-w-md">
          {isParsing 
            ? 'Parsing file locally for preview...' 
            : 'Upload a CSV file with any column structure. Our AI will handle the rest.'}
        </p>
        
        <div className="mt-8 flex items-center space-x-2 text-sm text-muted-foreground">
          <span className="bg-muted px-2 py-1 rounded">.csv</span>
          <span>Max size: 10MB</span>
        </div>
      </div>
    </div>
  );
}
