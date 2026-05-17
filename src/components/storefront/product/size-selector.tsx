'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface SizeSelectorProps {
  sizes: string[];
}

export function SizeSelector({ sizes }: SizeSelectorProps) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-foreground">
          Size:{' '}
          {selected ? (
            <span className="font-normal text-muted-foreground">{selected}</span>
          ) : (
            <span className="font-normal text-destructive">Select a size</span>
          )}
        </p>
        <button className="text-xs text-primary hover:underline">Size Guide</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {sizes.map((size) => (
          <button
            key={size}
            onClick={() => setSelected(size === selected ? null : size)}
            className={cn(
              'px-3 py-1.5 rounded-lg border text-sm font-medium transition-all duration-150',
              selected === size
                ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                : 'border-border bg-background text-foreground hover:border-primary/50'
            )}
          >
            {size}
          </button>
        ))}
      </div>
    </div>
  );
}
