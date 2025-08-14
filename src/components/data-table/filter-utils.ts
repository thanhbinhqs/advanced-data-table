import { FilterValue, FilterOperator, DataType } from './types';

export const getFilterOperators = (dataType: DataType): FilterOperator[] => {
  switch (dataType) {
    case 'text':
    case 'email':
    case 'url':
    case 'phone':
      return ['contains', 'equals', 'startsWith', 'endsWith'];
    case 'number':
    case 'currency':
    case 'percentage':
    case 'rating':
      return ['equals', 'greaterThan', 'lessThan', 'between'];
    case 'date':
      return ['dateEquals', 'dateBefore', 'dateAfter', 'dateBetween'];
    case 'boolean':
      return ['equals'];
    case 'custom':
      return ['contains', 'equals'];
    default:
      return ['contains', 'equals'];
  }
};

export const getOperatorLabel = (operator: FilterOperator): string => {
  const labels: Record<FilterOperator, string> = {
    contains: 'Contains',
    equals: 'Equals',
    startsWith: 'Starts with',
    endsWith: 'Ends with',
    greaterThan: 'Greater than',
    lessThan: 'Less than',
    between: 'Between',
    dateBefore: 'Before',
    dateAfter: 'After',
    dateBetween: 'Between dates',
    dateEquals: 'On date'
  };
  return labels[operator] || operator;
};

export const applyFilter = (value: any, filterValue: FilterValue, dataType: DataType): boolean => {
  if (value == null || value === undefined) return false;

  const { operator, value: filterVal, value2 } = filterValue;
  
  switch (operator) {
    case 'contains':
      return String(value).toLowerCase().includes(String(filterVal).toLowerCase());
    
    case 'equals':
      if (dataType === 'boolean') {
        return Boolean(value) === Boolean(filterVal);
      }
      return String(value).toLowerCase() === String(filterVal).toLowerCase();
    
    case 'startsWith':
      return String(value).toLowerCase().startsWith(String(filterVal).toLowerCase());
    
    case 'endsWith':
      return String(value).toLowerCase().endsWith(String(filterVal).toLowerCase());
    
    case 'greaterThan':
      return Number(value) > Number(filterVal);
    
    case 'lessThan':
      return Number(value) < Number(filterVal);
    
    case 'between':
      const num = Number(value);
      return num >= Number(filterVal) && num <= Number(value2);
    
    case 'dateEquals':
      const date = new Date(value);
      const filterDate = new Date(filterVal);
      return date.toDateString() === filterDate.toDateString();
    
    case 'dateBefore':
      return new Date(value) < new Date(filterVal);
    
    case 'dateAfter':
      return new Date(value) > new Date(filterVal);
    
    case 'dateBetween':
      const checkDate = new Date(value);
      return checkDate >= new Date(filterVal) && checkDate <= new Date(value2);
    
    default:
      return true;
  }
};

export const formatValue = (value: any, dataType: DataType): string => {
  if (value == null || value === undefined) return '';
  
  switch (dataType) {
    case 'currency':
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(Number(value));
    
    case 'date':
      return new Date(value).toLocaleDateString();
    
    case 'number':
      return new Intl.NumberFormat('en-US').format(Number(value));
    
    case 'percentage':
      return `${(Number(value) * 100).toFixed(1)}%`;
    
    case 'rating':
      return `${Number(value).toFixed(1)}/5.0`;
    
    case 'boolean':
      return value ? 'Yes' : 'No';
    
    case 'email':
      return String(value);
    
    case 'url':
      return String(value);
    
    case 'phone':
      // Basic phone number formatting
      const phone = String(value).replace(/\D/g, '');
      if (phone.length === 10) {
        return `(${phone.slice(0, 3)}) ${phone.slice(3, 6)}-${phone.slice(6)}`;
      }
      return String(value);
    
    case 'custom':
      return String(value);
    
    default:
      return String(value);
  }
};