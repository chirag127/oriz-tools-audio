import { Button } from '@chirag127/oriz-shell/ui/button';
import { Label } from '@chirag127/oriz-shell/ui/label';
import { NativeSelect, NativeSelectOption } from '@chirag127/oriz-shell/ui/native-select';
import { Textarea } from '@chirag127/oriz-shell/ui/textarea';
import type { ReactNode } from 'react';

export { Button, Label, NativeSelect, NativeSelectOption, Textarea };

export function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}

export function Notice({ kind = 'info', children }: { kind?: 'info' | 'error'; children: ReactNode }) {
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={`rounded-md border p-3 text-sm ${kind === 'error' ? 'border-destructive text-destructive' : 'text-muted-foreground'}`}
    >
      {children}
    </p>
  );
}
