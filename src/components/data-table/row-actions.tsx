import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { DotsThreeVertical } from '@phosphor-icons/react';
import { RowAction } from './types';
import { cn } from '@/lib/utils';

interface RowActionsProps<T = any> {
  row: T;
  actions: RowAction<T>[];
  className?: string;
}

export function RowActions<T = any>({ row, actions, className }: RowActionsProps<T>) {
  const [isLoading, setIsLoading] = useState<string | null>(null);

  if (!actions || actions.length === 0) {
    return null;
  }

  const handleAction = async (action: RowAction<T>) => {
    if (action.disabled?.(row)) {
      return;
    }

    setIsLoading(action.id);
    
    try {
      await action.action(row, () => {
        setIsLoading(null);
      });
    } catch (error) {
      console.error('Row action error:', error);
    } finally {
      setIsLoading(null);
    }
  };

  // Group actions by variant for visual separation
  const groupedActions = actions.reduce((groups, action) => {
    const variant = action.variant || 'default';
    if (!groups[variant]) {
      groups[variant] = [];
    }
    groups[variant].push(action);
    return groups;
  }, {} as Record<string, RowAction<T>[]>);

  const renderActions = () => {
    const items: React.ReactNode[] = [];
    const variants = ['default', 'outline', 'secondary', 'ghost', 'link', 'destructive'];
    
    variants.forEach((variant, variantIndex) => {
      const variantActions = groupedActions[variant];
      if (!variantActions || variantActions.length === 0) return;

      // Add separator between different variant groups (except before first group and destructive)
      if (variantIndex > 0 && items.length > 0 && variant !== 'destructive') {
        items.push(<DropdownMenuSeparator key={`separator-${variant}`} />);
      }

      // Add separator before destructive actions
      if (variant === 'destructive' && items.length > 0) {
        items.push(<DropdownMenuSeparator key="separator-destructive" />);
      }

      variantActions.forEach((action) => {
        const isDisabled = action.disabled?.(row) || isLoading === action.id;
        const IconComponent = action.icon;

        items.push(
          <DropdownMenuItem
            key={action.id}
            onClick={() => handleAction(action)}
            disabled={isDisabled}
            className={cn(
              "flex items-center gap-2 cursor-pointer",
              action.variant === 'destructive' && "text-destructive focus:text-destructive-foreground",
              isLoading === action.id && "opacity-50 cursor-not-allowed"
            )}
          >
            {IconComponent && (
              <IconComponent 
                className={cn(
                  "h-4 w-4",
                  isLoading === action.id && "animate-spin"
                )} 
              />
            )}
            <span>{action.label}</span>
            {isLoading === action.id && (
              <div className="ml-auto">
                <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
              </div>
            )}
          </DropdownMenuItem>
        );
      });
    });

    return items;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn("h-8 w-8 p-0 data-[state=open]:bg-muted", className)}
          disabled={isLoading !== null}
        >
          <DotsThreeVertical className="h-4 w-4" />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {renderActions()}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}