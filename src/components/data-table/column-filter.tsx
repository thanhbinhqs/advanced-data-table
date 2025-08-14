import React, { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, Calendar as CalendarIcon } from '@phosphor-icons/react';
import { FilterValue, FilterOperator, DataType } from './types';
import { getFilterOperators, getOperatorLabel } from './filter-utils';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface ColumnFilterProps {
  columnId: string;
  dataType: DataType;
  currentFilter?: FilterValue;
  onFilterChange: (columnId: string, filter: FilterValue | null) => void;
}

export const ColumnFilter: React.FC<ColumnFilterProps> = ({
  columnId,
  dataType,
  currentFilter,
  onFilterChange,
}) => {
  const [operator, setOperator] = useState<FilterOperator>(
    currentFilter?.operator || getFilterOperators(dataType)[0]
  );
  const [value, setValue] = useState(currentFilter?.value || '');
  const [value2, setValue2] = useState(currentFilter?.value2 || '');
  const [dateRange, setDateRange] = useState<{
    from?: Date;
    to?: Date;
  }>({
    from: currentFilter?.value ? new Date(currentFilter.value) : undefined,
    to: currentFilter?.value2 ? new Date(currentFilter.value2) : undefined,
  });

  const operators = getFilterOperators(dataType);

  const handleApplyFilter = () => {
    if (!value && !dateRange.from) return;

    let filterValue: FilterValue;

    if (dataType === 'date') {
      if (operator === 'dateBetween') {
        if (!dateRange.from || !dateRange.to) return;
        filterValue = {
          operator,
          value: dateRange.from.toISOString(),
          value2: dateRange.to.toISOString(),
        };
      } else {
        if (!dateRange.from) return;
        filterValue = {
          operator,
          value: dateRange.from.toISOString(),
        };
      }
    } else if (operator === 'between') {
      if (!value || !value2) return;
      filterValue = {
        operator,
        value: Number(value),
        value2: Number(value2),
      };
    } else {
      filterValue = {
        operator,
        value: dataType === 'number' || dataType === 'currency' ? Number(value) : value,
      };
    }

    onFilterChange(columnId, filterValue);
  };

  const handleClearFilter = () => {
    onFilterChange(columnId, null);
    setValue('');
    setValue2('');
    setDateRange({});
  };

  const renderValueInput = () => {
    if (dataType === 'date') {
      return (
        <div className="space-y-2">
          <Label>Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !dateRange.from && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange.from ? (
                  operator === 'dateBetween' ? (
                    dateRange.to ? (
                      `${format(dateRange.from, "LLL dd, y")} - ${format(dateRange.to, "LLL dd, y")}`
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    format(dateRange.from, "LLL dd, y")
                  )
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode={operator === 'dateBetween' ? 'range' : 'single'}
                defaultMonth={dateRange.from}
                selected={
                  operator === 'dateBetween'
                    ? { from: dateRange.from, to: dateRange.to }
                    : dateRange.from
                }
                onSelect={(selected) => {
                  if (operator === 'dateBetween') {
                    const range = selected as { from?: Date; to?: Date } | undefined;
                    setDateRange(range || {});
                  } else {
                    const single = selected as Date | undefined;
                    setDateRange({ from: single });
                  }
                }}
                numberOfMonths={operator === 'dateBetween' ? 2 : 1}
              />
            </PopoverContent>
          </Popover>
        </div>
      );
    }

    if (dataType === 'boolean') {
      return (
        <div className="space-y-2">
          <Label>Value</Label>
          <Select value={value} onValueChange={setValue}>
            <SelectTrigger>
              <SelectValue placeholder="Select value" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">Yes</SelectItem>
              <SelectItem value="false">No</SelectItem>
            </SelectContent>
          </Select>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        <div className="space-y-2">
          <Label>Value</Label>
          <Input
            type={dataType === 'number' || dataType === 'currency' ? 'number' : 'text'}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Enter value..."
          />
        </div>
        {operator === 'between' && (
          <div className="space-y-2">
            <Label>To</Label>
            <Input
              type="number"
              value={value2}
              onChange={(e) => setValue2(e.target.value)}
              placeholder="Enter end value..."
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4 p-4 min-w-[300px]">
      <div className="space-y-2">
        <Label>Operator</Label>
        <Select value={operator} onValueChange={(value) => setOperator(value as FilterOperator)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {operators.map((op) => (
              <SelectItem key={op} value={op}>
                {getOperatorLabel(op)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {renderValueInput()}

      <div className="flex gap-2">
        <Button onClick={handleApplyFilter} size="sm" className="flex-1">
          Apply Filter
        </Button>
        <Button onClick={handleClearFilter} variant="outline" size="sm">
          Clear
        </Button>
      </div>
    </div>
  );
};

interface ActiveFiltersProps {
  filters: Array<{
    columnId: string;
    filter: FilterValue;
    columnName: string;
    dataType: DataType;
  }>;
  onRemoveFilter: (columnId: string) => void;
  onClearAll: () => void;
}

export const ActiveFilters: React.FC<ActiveFiltersProps> = ({
  filters,
  onRemoveFilter,
  onClearAll,
}) => {
  if (filters.length === 0) return null;

  const formatFilterLabel = (filter: FilterValue, dataType: DataType) => {
    const { operator, value, value2 } = filter;
    const operatorLabel = getOperatorLabel(operator);

    if (dataType === 'date') {
      if (operator === 'dateBetween') {
        return `${operatorLabel}: ${format(new Date(value), 'MMM dd, yyyy')} - ${format(new Date(value2), 'MMM dd, yyyy')}`;
      }
      return `${operatorLabel}: ${format(new Date(value), 'MMM dd, yyyy')}`;
    }

    if (operator === 'between') {
      return `${operatorLabel}: ${value} - ${value2}`;
    }

    return `${operatorLabel}: ${value}`;
  };

  return (
    <div className="flex flex-wrap items-center gap-2 p-2 bg-muted/50 rounded-lg">
      <span className="text-sm font-medium text-muted-foreground">Active filters:</span>
      {filters.map(({ columnId, filter, columnName, dataType }) => (
        <Badge key={columnId} variant="secondary" className="gap-1">
          <span className="font-medium">{columnName}:</span>
          <span>{formatFilterLabel(filter, dataType)}</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-auto p-0 ml-1 hover:bg-transparent"
            onClick={() => onRemoveFilter(columnId)}
          >
            <X className="h-3 w-3" />
          </Button>
        </Badge>
      ))}
      {filters.length > 1 && (
        <Button variant="outline" size="sm" onClick={onClearAll}>
          Clear All
        </Button>
      )}
    </div>
  );
};