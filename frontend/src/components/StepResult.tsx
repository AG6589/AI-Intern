"use client";

import { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  flexRender,
  ColumnDef
} from '@tanstack/react-table';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { RefreshCcw, CheckCircle2, XCircle } from 'lucide-react';

interface StepResultProps {
  result: {
    imported: any[];
    skipped: any[];
    totalImported: number;
    totalSkipped: number;
  };
  onReset: () => void;
}

export default function StepResult({ result, onReset }: StepResultProps) {
  const [activeTab, setActiveTab] = useState<'IMPORTED' | 'SKIPPED'>('IMPORTED');

  const { imported, skipped, totalImported, totalSkipped } = result;
  
  const currentData = activeTab === 'IMPORTED' ? imported : skipped;
  
  const columns = useMemo<ColumnDef<any>[]>(() => {
    if (currentData.length === 0) return [];
    
    // Auto-generate columns based on the keys of the first row
    const keys = Object.keys(currentData[0]);
    
    // If we have skip_reason, put it first
    const sortedKeys = keys.sort((a, b) => {
      if (a === 'skip_reason') return -1;
      if (b === 'skip_reason') return 1;
      return 0;
    });

    return sortedKeys.map((key) => ({
      header: key === 'skip_reason' ? 'Reason for Skipping' : key,
      accessorKey: key,
    }));
  }, [currentData, activeTab]);

  const table = useReactTable({
    data: currentData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  return (
    <div className="flex flex-col h-full animate-in fade-in zoom-in-95 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-3">
            Import Summary
          </h2>
          <p className="text-muted-foreground mt-2">
            The AI has successfully processed your file.
          </p>
        </div>
        <Button onClick={onReset} variant="outline" className="gap-2">
          <RefreshCcw className="w-4 h-4" /> Import Another
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div 
          onClick={() => setActiveTab('IMPORTED')}
          className={`p-6 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
            activeTab === 'IMPORTED' ? 'border-green-500 bg-green-500/10 shadow-sm' : 'hover:border-primary/50'
          }`}
        >
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">Total Imported</p>
            <p className="text-4xl font-bold text-green-600 dark:text-green-400">{totalImported}</p>
          </div>
          <div className="bg-green-100 dark:bg-green-900/50 p-3 rounded-full">
            <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
        </div>

        <div 
          onClick={() => setActiveTab('SKIPPED')}
          className={`p-6 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
            activeTab === 'SKIPPED' ? 'border-red-500 bg-red-500/10 shadow-sm' : 'hover:border-primary/50'
          }`}
        >
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">Total Skipped</p>
            <p className="text-4xl font-bold text-red-600 dark:text-red-400">{totalSkipped}</p>
          </div>
          <div className="bg-red-100 dark:bg-red-900/50 p-3 rounded-full">
            <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
          </div>
        </div>
      </div>

      <div className="border rounded-md overflow-hidden bg-background">
        <div className="p-4 bg-muted/30 border-b font-medium flex items-center gap-2">
          {activeTab === 'IMPORTED' ? 'Imported Records (Mapped to Schema)' : 'Skipped Records'}
        </div>
        <div className="max-w-full overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} className="whitespace-nowrap px-4 py-3 font-semibold">
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="whitespace-nowrap px-4 py-2 max-w-[200px] truncate">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={Math.max(columns.length, 1)} className="h-24 text-center">
                    No {activeTab.toLowerCase()} records to display.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <span className="text-sm text-muted-foreground">
          Page {table.getState().pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
