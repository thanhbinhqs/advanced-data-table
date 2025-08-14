import React, { useState } from 'react';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { RowAction } from './types';
import { cn } from '@/lib/utils';

interface RowContextMenuProps<T = any> {
  row: T;
  actions: RowAction<T>[];
  children: React.ReactNode;
  className?: string;
}

export function RowContextMenu<T = any>({ 
  row, 
  actions, 
  children, 
  className 
}: RowContextMenuProps<T>) {
  const [isLoading, setIsLoading] = useState<string | null>(null);

  if (!actions || actions.length === 0) {
    return <>{children}</>;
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
        items.push(<ContextMenuSeparator key={`separator-${variant}`} />);
      }

      // Add separator before destructive actions
      if (variant === 'destructive' && items.length > 0) {
        items.push(<ContextMenuSeparator key="separator-destructive" />);
      }

      variantActions.forEach((action) => {
        const isDisabled = action.disabled?.(row) || isLoading === action.id;
        const IconComponent = action.icon;

        items.push(
          <ContextMenuItem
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
            <span className="flex-1">{action.label}</span>
            {isLoading === action.id && (
              <div className="ml-auto">
                <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
              </div>
            )}
          </ContextMenuItem>
        );
      });
    });

    return items;
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger className={cn("w-full", className)}>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-48">
        {renderActions()}
      </ContextMenuContent>
    </ContextMenu>
  );
}