import { Button } from '@chirag127/oriz-shell/ui/button';
import { Label } from '@chirag127/oriz-shell/ui/label';
import { NativeSelect, NativeSelectOption } from '@chirag127/oriz-shell/ui/native-select';
import { Textarea } from '@chirag127/oriz-shell/ui/textarea';
import type { ReactNode } from 'react';

export { Button, Label, NativeSelect, NativeSelectOption, Textarea };

export function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1.5 [&>[data-slot=native-select-wrapper]]:w-full [&>[data-slot=native-select-wrapper]]:min-w-0 [&>[data-slot=native-select-wrapper]]:max-w-full">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}

export function Notice({ kind = 'info', children }: { kind?: 'info' | 'error'; children: ReactNode }) {
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={`max-w-full rounded-md border p-3 text-sm [overflow-wrap:anywhere] ${kind === 'error' ? 'border-destructive text-destructive' : 'text-muted-foreground'}`}
    >
      {children}
    </p>
  );
}
