import React, { useEffect, useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Keyboard } from '@phosphor-icons/react';
import { RowAction, BulkAction } from './types';

export interface KeyboardShortcut {
  keys: string[];
  description: string;
  action: () => void;
  disabled?: boolean;
  category: 'navigation' | 'selection' | 'actions' | 'export';
}

interface KeyboardShortcutsProps<T> {
  selectedRows: T[];
  bulkActions?: BulkAction<T>[];
  rowActions?: RowAction<T>[];
  onExportCSV?: () => void;
  onExportExcel?: () => void;
  onExportPDF?: () => void;
  onSelectAll?: () => void;
  onClearSelection?: () => void;
  onFocusSearch?: () => void;
  onClearFilters?: () => void;
  onNextPage?: () => void;
  onPrevPage?: () => void;
  children?: React.ReactNode;
}

export function useKeyboardShortcuts<T>(
  shortcuts: KeyboardShortcut[],
  enabled: boolean = true
) {
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    // Don't trigger shortcuts when typing in inputs
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target instanceof HTMLSelectElement ||
      (event.target as HTMLElement)?.contentEditable === 'true'
    ) {
      return;
    }

    // Build current pressed keys
    const currentKeys = new Set<string>();
    
    // Add modifier keys
    if (event.ctrlKey || event.metaKey) currentKeys.add('ctrl');
    if (event.shiftKey) currentKeys.add('shift');
    if (event.altKey) currentKeys.add('alt');
    
    // Add the actual key
    const key = event.key.toLowerCase();
    currentKeys.add(key);

    // Check for matching shortcuts
    for (const shortcut of shortcuts) {
      if (shortcut.disabled) continue;
      
      const shortcutKeys = shortcut.keys.map(k => k.toLowerCase());
      const currentKeysArray = Array.from(currentKeys);
      
      // Check if all shortcut keys are pressed and sets match exactly
      const isMatch = shortcutKeys.length === currentKeysArray.length &&
                     shortcutKeys.every(key => currentKeys.has(key));
      
      if (isMatch) {
        event.preventDefault();
        event.stopPropagation();
        shortcut.action();
        break;
      }
    }

    setPressedKeys(currentKeys);
  }, [shortcuts, enabled]);

  const handleKeyUp = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;
    
    // Clear pressed keys when any key is released
    setPressedKeys(new Set());
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp, enabled]);

  return { pressedKeys };
}

export function KeyboardShortcuts<T>({
  selectedRows,
  bulkActions = [],
  rowActions = [],
  onExportCSV,
  onExportExcel,
  onExportPDF,
  onSelectAll,
  onClearSelection,
  onFocusSearch,
  onClearFilters,
  onNextPage,
  onPrevPage,
  children
}: KeyboardShortcutsProps<T>) {
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // Define shortcuts with their actions
  const shortcuts: KeyboardShortcut[] = [
    // Navigation shortcuts
    {
      keys: ['ctrl', '/'],
      description: 'Focus search',
      action: () => onFocusSearch?.(),
      category: 'navigation'
    },
    {
      keys: ['ctrl', 'k'],
      description: 'Show keyboard shortcuts',
      action: () => setIsHelpOpen(true),
      category: 'navigation'
    },
    {
      keys: ['arrowright'],
      description: 'Next page',
      action: () => onNextPage?.(),
      category: 'navigation'
    },
    {
      keys: ['arrowleft'],
      description: 'Previous page',
      action: () => onPrevPage?.(),
      category: 'navigation'
    },
    
    // Selection shortcuts
    {
      keys: ['ctrl', 'a'],
      description: 'Select all rows',
      action: () => onSelectAll?.(),
      category: 'selection'
    },
    {
      keys: ['escape'],
      description: 'Clear selection',
      action: () => onClearSelection?.(),
      disabled: selectedRows.length === 0,
      category: 'selection'
    },
    
    // Export shortcuts
    {
      keys: ['ctrl', 'shift', 'c'],
      description: 'Export to CSV',
      action: () => onExportCSV?.(),
      category: 'export'
    },
    {
      keys: ['ctrl', 'shift', 'e'],
      description: 'Export to Excel',
      action: () => onExportExcel?.(),
      category: 'export'
    },
    {
      keys: ['ctrl', 'shift', 'p'],
      description: 'Export to PDF',
      action: () => onExportPDF?.(),
      category: 'export'
    },
    
    // Filter shortcuts
    {
      keys: ['ctrl', 'shift', 'r'],
      description: 'Clear all filters',
      action: () => onClearFilters?.(),
      category: 'actions'
    },
  ];

  // Add bulk action shortcuts (Ctrl+1, Ctrl+2, etc.)
  const bulkActionShortcuts: KeyboardShortcut[] = bulkActions.slice(0, 9).map((action, index) => ({
    keys: ['ctrl', (index + 1).toString()],
    description: `Bulk action: ${action.label}`,
    action: () => {
      if (selectedRows.length > 0 && !action.disabled?.(selectedRows)) {
        action.action(selectedRows, () => {});
      }
    },
    disabled: selectedRows.length === 0 || action.disabled?.(selectedRows),
    category: 'actions' as const
  }));

  // Add row action shortcuts for single selection (Alt+1, Alt+2, etc.)
  const rowActionShortcuts: KeyboardShortcut[] = rowActions.slice(0, 9).map((action, index) => ({
    keys: ['alt', (index + 1).toString()],
    description: `Row action: ${action.label}`,
    action: () => {
      if (selectedRows.length === 1 && !action.disabled?.(selectedRows[0])) {
        action.action(selectedRows[0], () => {});
      }
    },
    disabled: selectedRows.length !== 1 || (selectedRows.length === 1 && action.disabled?.(selectedRows[0])),
    category: 'actions' as const
  }));

  const allShortcuts = [...shortcuts, ...bulkActionShortcuts, ...rowActionShortcuts];

  // Use the keyboard shortcuts hook
  useKeyboardShortcuts(allShortcuts);

  const shortcutsByCategory = {
    navigation: allShortcuts.filter(s => s.category === 'navigation'),
    selection: allShortcuts.filter(s => s.category === 'selection'),
    actions: allShortcuts.filter(s => s.category === 'actions'),
    export: allShortcuts.filter(s => s.category === 'export'),
  };

  const formatKeys = (keys: string[]) => {
    return keys.map(key => {
      const keyMap: Record<string, string> = {
        'ctrl': '⌘',
        'shift': '⇧',
        'alt': '⌥',
        'arrowright': '→',
        'arrowleft': '←',
        'arrowup': '↑',
        'arrowdown': '↓',
        'escape': 'Esc',
        '/': '?',
      };
      return keyMap[key.toLowerCase()] || key.toUpperCase();
    }).join(' + ');
  };

  return (
    <>
      {/* Keyboard shortcuts help dialog */}
      <Dialog open={isHelpOpen} onOpenChange={setIsHelpOpen}>
        <DialogTrigger asChild>
          {children || (
            <Button variant="outline" size="sm" className="gap-1 px-2 sm:gap-2 sm:px-3" title="Keyboard shortcuts">
              <Keyboard className="h-4 w-4" />
              <span className="hidden sm:inline">Shortcuts</span>
            </Button>
          )}
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Keyboard className="h-5 w-5" />
              Keyboard Shortcuts
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {Object.entries(shortcutsByCategory).map(([category, categoryShortcuts]) => {
              if (categoryShortcuts.length === 0) return null;
              
              return (
                <div key={category}>
                  <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-3">
                    {category}
                  </h3>
                  <div className="space-y-2">
                    {categoryShortcuts.map((shortcut, index) => (
                      <div 
                        key={index} 
                        className={`flex items-center justify-between py-2 px-3 rounded-lg border ${
                          shortcut.disabled ? 'opacity-50 bg-muted/20' : 'bg-muted/10'
                        }`}
                      >
                        <span className={`text-sm ${shortcut.disabled ? 'text-muted-foreground' : ''}`}>
                          {shortcut.description}
                        </span>
                        <Badge variant="secondary" className="font-mono text-xs">
                          {formatKeys(shortcut.keys)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            
            <div className="pt-4 border-t text-xs text-muted-foreground">
              <p className="mb-2"><strong>Tips:</strong></p>
              <ul className="space-y-1 text-xs">
                <li>• Shortcuts work when the table is focused (not when typing in inputs)</li>
                <li>• Bulk actions (Ctrl+1-9) work with selected rows</li>
                <li>• Row actions (Alt+1-9) work with a single selected row</li>
                <li>• Press Ctrl+K to show this help anytime</li>
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}