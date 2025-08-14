import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { 
  Download, 
  FileCsv, 
  FileXls, 
  FilePdf, 
  Printer,
  Settings 
} from '@phosphor-icons/react';
import { ExportOptions } from './types';
import { exportToCSV, exportToExcel, exportToPDF, printTable } from './export-utils';

interface ExportButtonsProps {
  data: any[];
  filename?: string;
  title?: string;
  availableColumns: Array<{ id: string; name: string }>;
  visibleColumns: string[];
}

export const ExportButtons: React.FC<ExportButtonsProps> = ({
  data,
  filename = 'data-export',
  title = 'Data Export',
  availableColumns,
  visibleColumns,
}) => {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    filename,
    title,
    includeFiltered: true,
    selectedColumns: visibleColumns,
    orientation: 'landscape',
  });

  const handleQuickExport = (format: 'csv' | 'excel' | 'pdf' | 'print') => {
    if (data.length === 0) {
      toast.error('No data to export');
      return;
    }

    const exportData = prepareExportData(data, visibleColumns);
    const timestamp = new Date().toISOString().split('T')[0];
    const defaultFilename = `${filename}-${timestamp}`;

    try {
      switch (format) {
        case 'csv':
          exportToCSV(exportData, { filename: defaultFilename, title });
          toast.success('CSV exported successfully');
          break;
        case 'excel':
          exportToExcel(exportData, { filename: defaultFilename, title });
          toast.success('Excel file exported successfully');
          break;
        case 'pdf':
          exportToPDF(exportData, { 
            filename: defaultFilename, 
            title,
            orientation: 'landscape' 
          });
          toast.success('PDF exported successfully');
          break;
        case 'print':
          printTable(exportData, { title });
          break;
      }
    } catch (error) {
      toast.error(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleAdvancedExport = (format: 'csv' | 'excel' | 'pdf' | 'print') => {
    if (data.length === 0) {
      toast.error('No data to export');
      return;
    }

    const exportData = prepareExportData(data, exportOptions.selectedColumns || visibleColumns);
    const finalOptions = {
      ...exportOptions,
      filename: exportOptions.filename || `${filename}-${new Date().toISOString().split('T')[0]}`,
    };

    try {
      switch (format) {
        case 'csv':
          exportToCSV(exportData, finalOptions);
          toast.success('CSV exported successfully');
          break;
        case 'excel':
          exportToExcel(exportData, finalOptions);
          toast.success('Excel file exported successfully');
          break;
        case 'pdf':
          exportToPDF(exportData, finalOptions);
          toast.success('PDF exported successfully');
          break;
        case 'print':
          printTable(exportData, finalOptions);
          break;
      }
      setIsAdvancedOpen(false);
    } catch (error) {
      toast.error(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const prepareExportData = (sourceData: any[], columns: string[]) => {
    return sourceData.map(row => {
      const filteredRow: any = {};
      columns.forEach(col => {
        if (row.hasOwnProperty(col)) {
          filteredRow[col] = row[col];
        }
      });
      return filteredRow;
    });
  };

  const handleColumnToggle = (columnId: string, checked: boolean) => {
    setExportOptions(prev => ({
      ...prev,
      selectedColumns: checked
        ? [...(prev.selectedColumns || []), columnId]
        : (prev.selectedColumns || []).filter(id => id !== columnId)
    }));
  };

  const selectAllColumns = () => {
    setExportOptions(prev => ({
      ...prev,
      selectedColumns: availableColumns.map(col => col.id)
    }));
  };

  const selectVisibleColumns = () => {
    setExportOptions(prev => ({
      ...prev,
      selectedColumns: visibleColumns
    }));
  };

  return (
    <div className="flex items-center gap-1">
      {/* Quick Export Buttons - responsive layout */}
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickExport('csv')}
          className="gap-1 px-2 sm:gap-2 sm:px-3"
          data-export="csv"
          title="Export to CSV"
        >
          <FileCsv className="h-4 w-4" />
          <span className="hidden sm:inline">CSV</span>
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickExport('excel')}
          className="gap-1 px-2 sm:gap-2 sm:px-3"
          data-export="excel"
          title="Export to Excel"
        >
          <FileXls className="h-4 w-4" />
          <span className="hidden sm:inline">Excel</span>
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickExport('pdf')}
          className="gap-1 px-2 sm:gap-2 sm:px-3"
          data-export="pdf"
          title="Export to PDF"
        >
          <FilePdf className="h-4 w-4" />
          <span className="hidden sm:inline">PDF</span>
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickExport('print')}
          className="gap-1 px-2 sm:gap-2 sm:px-3"
          title="Print table"
        >
          <Printer className="h-4 w-4" />
          <span className="hidden sm:inline">Print</span>
        </Button>
      </div>

      {/* Advanced Export Dialog */}
      <Dialog open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1 px-2 sm:gap-2 sm:px-3" title="Advanced export options">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Advanced</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Export Options</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Filename */}
            <div className="space-y-2">
              <Label htmlFor="filename">Filename</Label>
              <Input
                id="filename"
                value={exportOptions.filename || ''}
                onChange={(e) => setExportOptions(prev => ({ ...prev, filename: e.target.value }))}
                placeholder="Enter filename..."
              />
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={exportOptions.title || ''}
                onChange={(e) => setExportOptions(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter title..."
              />
            </div>

            {/* PDF Orientation */}
            <div className="space-y-2">
              <Label>PDF Orientation</Label>
              <Select
                value={exportOptions.orientation}
                onValueChange={(value: 'portrait' | 'landscape') =>
                  setExportOptions(prev => ({ ...prev, orientation: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="landscape">Landscape</SelectItem>
                  <SelectItem value="portrait">Portrait</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Column Selection */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Columns to Export</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={selectVisibleColumns}
                  >
                    Visible Only
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={selectAllColumns}
                  >
                    Select All
                  </Button>
                </div>
              </div>
              
              <div className="max-h-40 overflow-y-auto space-y-2 border rounded-md p-3">
                {availableColumns.map(column => (
                  <div key={column.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`column-${column.id}`}
                      checked={(exportOptions.selectedColumns || []).includes(column.id)}
                      onCheckedChange={(checked) =>
                        handleColumnToggle(column.id, checked as boolean)
                      }
                    />
                    <Label
                      htmlFor={`column-${column.id}`}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {column.name}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Export Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-4 border-t">
              <Button
                onClick={() => handleAdvancedExport('csv')}
                variant="outline"
                className="gap-2"
              >
                <FileCsv className="h-4 w-4" />
                Export CSV
              </Button>
              
              <Button
                onClick={() => handleAdvancedExport('excel')}
                variant="outline"
                className="gap-2"
              >
                <FileXls className="h-4 w-4" />
                Export Excel
              </Button>
              
              <Button
                onClick={() => handleAdvancedExport('pdf')}
                variant="outline"
                className="gap-2"
              >
                <FilePdf className="h-4 w-4" />
                Export PDF
              </Button>
              
              <Button
                onClick={() => handleAdvancedExport('print')}
                variant="outline"
                className="gap-2"
              >
                <Printer className="h-4 w-4" />
                Print
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};