import React from 'react';

export interface ColumnFilter {
  id: string;
  value: any;
  operator: FilterOperator;
}

export type FilterOperator = 
  | 'contains'
  | 'equals'
  | 'startsWith'
  | 'endsWith'
  | 'greaterThan'
  | 'lessThan'
  | 'between'
  | 'dateBefore'
  | 'dateAfter'
  | 'dateBetween'
  | 'dateEquals';

export interface ExportOptions {
  filename?: string;
  includeFiltered?: boolean;
  selectedColumns?: string[];
  title?: string;
  orientation?: 'portrait' | 'landscape';
}

export interface FilterValue {
  operator: FilterOperator;
  value: any;
  value2?: any; // For between operations
}

export interface TableState {
  globalFilter: string;
  columnFilters: ColumnFilter[];
  sorting: Array<{
    id: string;
    desc: boolean;
  }>;
  columnVisibility: Record<string, boolean>;
  columnSizing: Record<string, number>;
  pagination: {
    pageIndex: number;
    pageSize: number;
  };
  rowSelection: Record<string, boolean>;
}

export type DataType = 'text' | 'number' | 'date' | 'currency' | 'boolean' | 'percentage' | 'rating' | 'email' | 'url' | 'phone' | 'custom';

export interface BulkAction<T = any> {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  disabled?: (selectedRows: T[]) => boolean;
  action: (selectedRows: T[], onComplete?: () => void) => void | Promise<void>;
}

export interface RowAction<T = any> {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  disabled?: (row: T) => boolean;
  action: (row: T, onComplete?: () => void) => void | Promise<void>;
}