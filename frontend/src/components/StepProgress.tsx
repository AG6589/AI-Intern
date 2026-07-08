"use client";

import { useEffect, useState } from 'react';
import { Progress } from './ui/progress';
import { useMutation } from '@tanstack/react-query';
import { importCSVFile } from '@/lib/api';
import { Loader2, ServerCog, Sparkles, UploadCloud } from 'lucide-react';

interface StepProgressProps {
  file: File | null;
  onSuccess: (data: any) => void;
  onError: (error: string) => void;
}

export default function StepProgress({ file, onSuccess, onError }: StepProgressProps) {
  const [progressValue, setProgressValue] = useState(10);
  const [statusText, setStatusText] = useState('Uploading CSV...');

  const mutation = useMutation({
    mutationFn: importCSVFile,
    onSuccess: (data) => {
      setProgressValue(100);
      setStatusText('Completed');
      setTimeout(() => onSuccess(data), 500);
    },
    onError: (error: any) => {
      onError(error.response?.data?.error || error.message || 'An unknown error occurred');
    }
  });

  useEffect(() => {
    if (file && !mutation.isPending && !mutation.isSuccess && !mutation.isError) {
      mutation.mutate(file);
      
      // Simulate progress for better UX
      const timer1 = setTimeout(() => {
        setProgressValue(30);
        setStatusText('Parsing CSV...');
      }, 1500);
      
      const timer2 = setTimeout(() => {
        setProgressValue(60);
        setStatusText('AI Processing...');
      }, 4000);

      const timer3 = setTimeout(() => {
        setProgressValue(85);
        setStatusText('Validating Results...');
      }, 8000);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
      };
    }
  }, [file, mutation]);

  return (
    <div className="flex flex-col items-center justify-center py-16 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse"></div>
        <div className="relative bg-background border p-6 rounded-full shadow-lg">
          {progressValue < 30 ? (
            <UploadCloud className="w-12 h-12 text-blue-500 animate-bounce" />
          ) : progressValue < 60 ? (
            <ServerCog className="w-12 h-12 text-indigo-500 animate-spin-slow" />
          ) : (
            <Sparkles className="w-12 h-12 text-primary animate-pulse" />
          )}
        </div>
      </div>
      
      <h2 className="text-2xl font-semibold mb-2">Processing Data</h2>
      <p className="text-muted-foreground mb-8 text-center max-w-sm h-6">
        {statusText}
      </p>

      <div className="w-full max-w-md">
        <Progress value={progressValue} className="h-3 w-full" />
      </div>
      
      <div className="mt-6 flex items-center text-sm text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin mr-2" />
        Please do not close this window
      </div>
    </div>
  );
}
