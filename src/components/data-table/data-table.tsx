import React, { useState, useMemo, useEffect } from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  SortingState,
  ColumnFiltersState,
  VisibilityState,
  ColumnSizingState,
  PaginationState,
  RowSelectionState,
} from '@tanstack/react-table';
import { useKV } from '@github/spark/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuCheckboxItem } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  CaretUp, 
  CaretDown, 
  FunnelSimple, 
  Eye,
  EyeSlash,
  MagnifyingGlass,
  X,
  Columns,
  ArrowsOutLineHorizontal,
  CaretLeft,
  CaretRight,
  CaretDoubleLeft,
  CaretDoubleRight
} from '@phosphor-icons/react';
import { ColumnFilter, ActiveFilters } from './column-filter';
import { ExportButtons } from './export-buttons';
import { BulkActions } from './bulk-actions';
import { RowActions } from './row-actions';
import { RowContextMenu } from './row-context-menu';
import { KeyboardShortcuts } from './keyboard-shortcuts';
import { FilterValue, DataType, TableState, BulkAction, RowAction } from './types';
import { applyFilter, formatValue } from './filter-utils';
import { cn } from '@/lib/utils';

export interface DataTableColumn<T = any> extends Omit<ColumnDef<T>, 'id'> {
  id: string;
  header: string;
  accessorKey?: keyof T;
  dataType?: DataType;
  enableSorting?: boolean;
  enableFiltering?: boolean;
  sticky?: 'left' | 'right' | false;
  formatter?: (value: any) => string;
  cell?: (info: { getValue: () => any }) => React.ReactNode;
}

interface DataTableProps<T = any> {
  data: T[];
  columns: DataTableColumn<T>[];
  tableId?: string;
  title?: string;
  enableGlobalSearch?: boolean;
  enableFiltering?: boolean;
  enableSorting?: boolean;
  enableExport?: boolean;
  enableColumnVisibility?: boolean;
  enableColumnResizing?: boolean;
  enablePagination?: boolean;
  enableRowSelection?: boolean;
  enableRowActions?: boolean;
  enableRowContextMenu?: boolean;
  bulkActions?: BulkAction<T>[];
  rowActions?: RowAction<T>[];
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  className?: string;
  getRowId?: (row: T) => string;
}

export function DataTable<T = any>({
  data,
  columns,
  tableId = 'data-table',
  title = 'Data Table',
  enableGlobalSearch = true,
  enableFiltering = true,
  enableSorting = true,
  enableExport = true,
  enableColumnVisibility = true,
  enableColumnResizing = true,
  enablePagination = true,
  enableRowSelection = false,
  enableRowActions = false,
  enableRowContextMenu = true,
  bulkActions = [],
  rowActions = [],
  defaultPageSize = 10,
  pageSizeOptions = [5, 10, 20, 50, 100],
  className,
  getRowId,
}: DataTableProps<T>) {
  // Persistent state using useKV
  const [tableState, setTableState] = useKV<TableState>(`table-state-${tableId}`, {
    globalFilter: '',
    columnFilters: [],
    sorting: [],
    columnVisibility: {},
    columnSizing: {},
    pagination: {
      pageIndex: 0,
      pageSize: defaultPageSize,
    },
    rowSelection: {},
  });

  // Local state
  const [globalFilter, setGlobalFilter] = useState(tableState.globalFilter);
  const [sorting, setSorting] = useState<SortingState>(tableState.sorting);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(tableState.columnVisibility);
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(tableState.columnSizing);
  const [pagination, setPagination] = useState<PaginationState>(tableState.pagination);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>(tableState.rowSelection);

  // Convert our custom column filters to TanStack format
  const activeFilters = useMemo(() => {
    return tableState.columnFilters.map(filter => ({
      columnId: filter.id,
      filter: {
        operator: filter.operator,
        value: filter.value,
        value2: (filter as any).value2,
      } as FilterValue,
      columnName: columns.find(col => col.id === filter.id)?.header || filter.id,
      dataType: columns.find(col => col.id === filter.id)?.dataType || 'text',
    }));
  }, [tableState.columnFilters, columns]);

  // Custom filter function that applies our advanced filters
  const customFilterFn = (row: any, columnId: string, filterValue: any) => {
    const column = columns.find(col => col.id === columnId);
    if (!column) return true;

    const rowValue = row.getValue(columnId);
    const dataType = column.dataType || 'text';

    // Handle global search
    if (typeof filterValue === 'string') {
      return String(rowValue).toLowerCase().includes(filterValue.toLowerCase());
    }

    // Handle our custom filter format
    if (filterValue && typeof filterValue === 'object' && 'operator' in filterValue) {
      return applyFilter(rowValue, filterValue as FilterValue, dataType);
    }

    return true;
  };

  // Convert columns to TanStack format
  const tableColumns = useMemo<ColumnDef<T>[]>(() => {
    const cols: ColumnDef<T>[] = [];

    // Add selection column if enabled
    if (enableRowSelection) {
      cols.push({
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
            className="translate-y-[2px]"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
            className="translate-y-[2px]"
          />
        ),
        enableSorting: false,
        enableHiding: false,
        size: 40,
      });
    }

    // Add data columns
    const dataColumns = columns.map(col => ({
      id: col.id,
      accessorKey: col.accessorKey,
      header: ({ column }) => (
        <div className="flex items-center gap-1 min-w-0">
          <span className="font-semibold truncate flex-1">{col.header}</span>
          <div className="flex items-center gap-1 flex-shrink-0">
            {enableSorting && col.enableSorting !== false && (
              <div className="flex flex-col">
                <CaretUp 
                  className={cn(
                    "h-3 w-3 cursor-pointer transition-colors",
                    column.getIsSorted() === 'asc' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                  )}
                  onClick={() => column.toggleSorting(false)}
                />
                <CaretDown 
                  className={cn(
                    "h-3 w-3 cursor-pointer transition-colors",
                    column.getIsSorted() === 'desc' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                  )}
                  onClick={() => column.toggleSorting(true)}
                />
              </div>
            )}
            {enableFiltering && col.enableFiltering !== false && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "h-6 w-6 p-0",
                      activeFilters.some(f => f.columnId === col.id) && "text-primary"
                    )}
                  >
                    <FunnelSimple className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <ColumnFilter
                    columnId={col.id}
                    dataType={col.dataType || 'text'}
                    currentFilter={activeFilters.find(f => f.columnId === col.id)?.filter}
                    onFilterChange={handleColumnFilterChange}
                  />
                </PopoverContent>
              </Popover>
            )}
          </div>
        </div>
      ),
      cell: col.cell || (({ getValue }) => {
        const value = getValue();
        if (col.formatter) {
          return col.formatter(value);
        }
        if (col.dataType) {
          return formatValue(value, col.dataType);
        }
        return value;
      }),
      enableSorting: enableSorting && col.enableSorting !== false,
      filterFn: customFilterFn,
      size: col.size,
      minSize: col.minSize,
      maxSize: col.maxSize,
    }));

    // Add row actions column if enabled (at the end)
    if (enableRowActions && rowActions && rowActions.length > 0) {
      dataColumns.push({
        id: 'actions',
        header: () => (
          <div className="text-center">
            <span>Actions</span>
          </div>
        ),
        cell: ({ row }) => (
          <div className="flex justify-center">
            <RowActions row={row.original} actions={rowActions} />
          </div>
        ),
        enableSorting: false,
        enableHiding: false,
        enableColumnFilter: false,
        size: 80,
        meta: {
          align: 'center',
        },
      });
    }

    return [...cols, ...dataColumns];
  }, [columns, enableSorting, enableFiltering, enableRowSelection, enableRowActions, rowActions, activeFilters]);

  const table = useReactTable({
    data,
    columns: tableColumns,
    state: {
      globalFilter,
      sorting,
      columnFilters,
      columnVisibility,
      columnSizing,
      pagination: enablePagination ? pagination : undefined,
      rowSelection: enableRowSelection ? rowSelection : undefined,
    },
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnSizingChange: setColumnSizing,
    onPaginationChange: enablePagination ? setPagination : undefined,
    onRowSelectionChange: enableRowSelection ? setRowSelection : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: enablePagination ? getPaginationRowModel() : undefined,
    enableColumnResizing: enableColumnResizing,
    enableRowSelection: enableRowSelection,
    columnResizeMode: 'onChange',
    manualPagination: false,
    getRowId: getRowId,
  });

  // Handle column filter changes
  const handleColumnFilterChange = (columnId: string, filter: FilterValue | null) => {
    setTableState(prev => ({
      ...prev,
      columnFilters: filter 
        ? [
            ...prev.columnFilters.filter(f => f.id !== columnId),
            { id: columnId, value: filter.value, operator: filter.operator, ...filter }
          ]
        : prev.columnFilters.filter(f => f.id !== columnId)
    }));

    // Also update the table's column filters for real-time filtering
    if (filter) {
      table.getColumn(columnId)?.setFilterValue(filter);
    } else {
      table.getColumn(columnId)?.setFilterValue(undefined);
    }
  };

  const handleRemoveFilter = (columnId: string) => {
    handleColumnFilterChange(columnId, null);
  };

  const handleClearAllFilters = () => {
    setTableState(prev => ({ ...prev, columnFilters: [] }));
    table.resetColumnFilters();
  };

  // Persist state changes
  useEffect(() => {
    setTableState(prev => ({ 
      ...prev, 
      globalFilter, 
      sorting, 
      columnVisibility, 
      columnSizing,
      pagination: enablePagination ? pagination : prev.pagination,
      rowSelection: enableRowSelection ? rowSelection : prev.rowSelection,
    }));
  }, [globalFilter, sorting, columnVisibility, columnSizing, pagination, rowSelection, enablePagination, enableRowSelection, setTableState]);

  // Get selected rows data
  const selectedRows = useMemo(() => {
    if (!enableRowSelection) return [];
    return table.getFilteredSelectedRowModel().rows.map(row => row.original);
  }, [table, enableRowSelection]);

  // Get filtered data for export
  const exportData = useMemo(() => {
    const rows = enablePagination ? table.getFilteredRowModel().rows : table.getRowModel().rows;
    return rows.map(row => {
      const rowData: any = {};
      columns.forEach(col => {
        const value = row.getValue(col.id);
        rowData[col.id] = col.formatter ? col.formatter(value) : 
                         col.dataType ? formatValue(value, col.dataType) : value;
      });
      return rowData;
    });
  }, [table.getFilteredRowModel().rows, table.getRowModel().rows, columns, enablePagination]);

  const visibleColumns = table.getVisibleLeafColumns().map(col => col.id);
  const availableColumns = columns.map(col => ({ id: col.id, name: col.header }));

  // Keyboard shortcut handlers
  const handleFocusSearch = () => {
    const searchInput = document.querySelector(`[placeholder="Search all columns..."]`) as HTMLInputElement;
    if (searchInput) {
      searchInput.focus();
    }
  };

  const handleSelectAll = () => {
    if (enableRowSelection) {
      table.toggleAllRowsSelected();
    }
  };

  const handleClearSelection = () => {
    if (enableRowSelection) {
      setRowSelection({});
    }
  };

  const handleNextPage = () => {
    if (enablePagination && table.getCanNextPage()) {
      table.nextPage();
    }
  };

  const handlePrevPage = () => {
    if (enablePagination && table.getCanPreviousPage()) {
      table.previousPage();
    }
  };

  // Export handlers for keyboard shortcuts
  const handleExportCSV = () => {
    // We'll call the export function directly since ExportButtons handles this internally
    // For now, we'll trigger the export button click programmatically
    const csvButton = document.querySelector('[data-export="csv"]') as HTMLButtonElement;
    if (csvButton) {
      csvButton.click();
    }
  };

  const handleExportExcel = () => {
    const excelButton = document.querySelector('[data-export="excel"]') as HTMLButtonElement;
    if (excelButton) {
      excelButton.click();
    }
  };

  const handleExportPDF = () => {
    const pdfButton = document.querySelector('[data-export="pdf"]') as HTMLButtonElement;
    if (pdfButton) {
      pdfButton.click();
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header with search and controls */}
      <div className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
            {enableGlobalSearch && (
              <div className="relative w-full max-w-sm">
                <MagnifyingGlass className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search all columns..."
                  value={globalFilter}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  className="pl-8"
                />
                {globalFilter && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1 h-6 w-6 p-0"
                    onClick={() => setGlobalFilter('')}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Controls - responsive layout */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:flex-wrap">
            {/* Column visibility toggle */}
            {enableColumnVisibility && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="justify-start gap-2 w-full sm:w-auto">
                    <Columns className="h-4 w-4" />
                    <span>Columns</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {table.getAllLeafColumns().map(column => (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) => column.toggleVisibility(!!value)}
                    >
                      {columns.find(col => col.id === column.id)?.header}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Export buttons */}
            {enableExport && (
              <div className="w-full sm:w-auto">
                <ExportButtons
                  data={exportData}
                  filename={tableId}
                  title={title}
                  availableColumns={availableColumns}
                  visibleColumns={visibleColumns}
                />
              </div>
            )}

            {/* Keyboard shortcuts help */}
            <div className="w-full sm:w-auto">
              <KeyboardShortcuts
                selectedRows={selectedRows}
                bulkActions={bulkActions}
                rowActions={rowActions}
                onExportCSV={handleExportCSV}
                onExportExcel={handleExportExcel}
                onExportPDF={handleExportPDF}
                onSelectAll={handleSelectAll}
                onClearSelection={handleClearSelection}
                onFocusSearch={handleFocusSearch}
                onClearFilters={handleClearAllFilters}
                onNextPage={handleNextPage}
                onPrevPage={handlePrevPage}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Active filters */}
      <ActiveFilters
        filters={activeFilters}
        onRemoveFilter={handleRemoveFilter}
        onClearAll={handleClearAllFilters}
      />

      {/* Bulk actions */}
      {enableRowSelection && (
        <BulkActions
          selectedRows={selectedRows}
          totalRows={table.getFilteredRowModel().rows.length}
          onClearSelection={() => setRowSelection({})}
          bulkActions={bulkActions}
        />
      )}

      {/* Data summary */}
      <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:gap-4">
        {enablePagination ? (
          <span>
            Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to{' '}
            {Math.min(
              (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
              table.getFilteredRowModel().rows.length
            )}{' '}
            of {table.getFilteredRowModel().rows.length} filtered rows
            {table.getFilteredRowModel().rows.length !== data.length && (
              <span> (from {data.length} total rows)</span>
            )}
          </span>
        ) : (
          <span>
            Showing {table.getFilteredRowModel().rows.length} of {data.length} rows
          </span>
        )}
        {activeFilters.length > 0 && (
          <Badge variant="outline">
            {activeFilters.length} filter{activeFilters.length !== 1 ? 's' : ''} active
          </Badge>
        )}
      </div>

      {/* Table */}
      <Card>
        <div className="relative overflow-hidden">
          <div className="overflow-x-auto">
            <Table 
              style={{ 
                width: table.getTotalSize(),
                tableLayout: 'fixed',
                minWidth: '100%'
              }}
            >
              <TableHeader>
                {table.getHeaderGroups().map(headerGroup => (
                  <TableRow key={headerGroup.id} className="hover:bg-transparent">
                    {headerGroup.headers.map(header => (
                      <TableHead
                        key={header.id}
                        style={{
                          width: header.getSize(),
                          minWidth: header.getSize(),
                          maxWidth: header.getSize(),
                          position: 'relative',
                        }}
                        className="border-r last:border-r-0 bg-muted/50 font-semibold sticky top-0 z-10"
                      >
                        <div className="flex items-center gap-2 min-h-[40px]">
                          {header.isPlaceholder
                            ? null
                            : flexRender(header.column.columnDef.header, header.getContext())
                          }
                        </div>
                        {/* Column resizer */}
                        {enableColumnResizing && header.column.getCanResize() && (
                          <div
                            onMouseDown={header.getResizeHandler()}
                            onTouchStart={header.getResizeHandler()}
                            className={cn(
                              "absolute right-0 top-0 h-full w-1 cursor-col-resize select-none touch-none bg-border opacity-0 hover:opacity-100 active:bg-primary active:opacity-100",
                              header.column.getIsResizing() && "bg-primary opacity-100"
                            )}
                          />
                        )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map(row => {
                    const rowContent = (
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() && "selected"}
                        className="hover:bg-muted/50 transition-colors"
                      >
                        {row.getVisibleCells().map(cell => (
                          <TableCell
                            key={cell.id}
                            style={{ 
                              width: cell.column.getSize(),
                              minWidth: cell.column.getSize(),
                              maxWidth: cell.column.getSize(),
                            }}
                            className="border-r last:border-r-0 overflow-hidden"
                          >
                            <div className="truncate min-h-[40px] flex items-center">
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </div>
                          </TableCell>
                        ))}
                      </TableRow>
                    );

                    // Wrap with context menu if enabled and actions are available
                    if (enableRowContextMenu && rowActions && rowActions.length > 0) {
                      return (
                        <RowContextMenu 
                          key={row.id}
                          row={row.original} 
                          actions={rowActions}
                        >
                          {rowContent}
                        </RowContextMenu>
                      );
                    }

                    return rowContent;
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={tableColumns.length} className="h-24 text-center">
                      No results found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </Card>

      {/* Pagination controls */}
      {enablePagination && (
        <div className="space-y-4 sm:space-y-0">
          {/* Mobile pagination - stack vertically */}
          <div className="flex flex-col gap-4 sm:hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Rows per page:</span>
                <Select
                  value={table.getState().pagination.pageSize.toString()}
                  onValueChange={(value) => {
                    table.setPageSize(Number(value));
                  }}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {pageSizeOptions.map((size) => (
                      <SelectItem key={size} value={size.toString()}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="text-sm text-muted-foreground">
                Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
              </div>
            </div>
            <div className="flex items-center justify-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
                className="h-9 w-9 p-0"
              >
                <CaretDoubleLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="h-9 w-9 p-0"
              >
                <CaretLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center px-3 py-2 text-sm text-muted-foreground">
                {table.getState().pagination.pageIndex + 1}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="h-9 w-9 p-0"
              >
                <CaretRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
                className="h-9 w-9 p-0"
              >
                <CaretDoubleRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Desktop pagination - horizontal layout */}
          <div className="hidden sm:flex sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Rows per page:</span>
              <Select
                value={table.getState().pagination.pageSize.toString()}
                onValueChange={(value) => {
                  table.setPageSize(Number(value));
                }}
              >
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageSizeOptions.map((size) => (
                    <SelectItem key={size} value={size.toString()}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
                className="h-8 w-8 p-0"
                title="First page"
              >
                <CaretDoubleLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="h-8 w-8 p-0"
                title="Previous page"
              >
                <CaretLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="h-8 w-8 p-0"
                title="Next page"
              >
                <CaretRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
                className="h-8 w-8 p-0"
                title="Last page"
              >
                <CaretDoubleRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}