import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { BulkAction } from './types';
import { cn } from '@/lib/utils';

interface BulkActionsProps<T = any> {
  selectedRows: T[];
  totalRows: number;
  onClearSelection: () => void;
  bulkActions?: BulkAction<T>[];
  className?: string;
}

export function BulkActions<T = any>({
  selectedRows,
  totalRows,
  onClearSelection,
  bulkActions = [],
  className,
}: BulkActionsProps<T>) {
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleBulkAction = async (action: BulkAction<T>) => {
    if (action.disabled?.(selectedRows)) {
      return;
    }

    setIsLoading(action.id);
    
    try {
      await action.action(selectedRows, () => {
        onClearSelection();
        setIsLoading(null);
        toast.success(`${action.label} completed successfully`);
      });
    } catch (error) {
      console.error(`Error performing ${action.label}:`, error);
      toast.error(`Failed to ${action.label.toLowerCase()}`);
    } finally {
      setIsLoading(null);
    }
  };

  if (selectedRows.length === 0) {
    return null;
  }

  return (
    <div className={cn(
      "flex flex-col gap-3 p-3 bg-muted/50 border rounded-lg sm:flex-row sm:items-center sm:justify-between",
      className
    )}>
      <div className="flex items-center gap-3">
        <Badge variant="outline" className="font-medium">
          {selectedRows.length} of {totalRows} selected
        </Badge>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearSelection}
          className="h-7 px-2 text-xs"
        >
          Clear selection
        </Button>
      </div>

      {bulkActions.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {bulkActions.map((action) => {
            const Icon = action.icon;
            const isDisabled = action.disabled?.(selectedRows) || isLoading !== null;
            const isActionLoading = isLoading === action.id;

            return (
              <Button
                key={action.id}
                variant={action.variant || 'default'}
                size="sm"
                onClick={() => handleBulkAction(action)}
                disabled={isDisabled}
                className="h-7 gap-1.5"
              >
                {Icon && !isActionLoading && <Icon className="h-3.5 w-3.5" />}
                {isActionLoading && (
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                )}
                <span className="hidden sm:inline">{action.label}</span>
                <span className="sm:hidden">{action.label.split(' ')[0]}</span>
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}