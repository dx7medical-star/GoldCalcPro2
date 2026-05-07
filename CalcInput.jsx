import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CalcInput({ label, value, onChange, error, step = "any", placeholder = "0" }) {
  const handleChange = (e) => {
    const val = e.target.value.replace(',', '.');
    onChange(val);
  };

  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        {label}
      </Label>
      <Input
        type="text"
        inputMode="decimal"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className={`h-11 text-base font-medium bg-background ${error ? 'border-destructive ring-1 ring-destructive/30' : ''}`}
      />
      {error && (
        <p className="text-xs text-destructive font-medium">{error}</p>
      )}
    </div>
  );
}