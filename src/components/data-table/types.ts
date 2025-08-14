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
}

export type DataType = 'text' | 'number' | 'date' | 'currency' | 'boolean';