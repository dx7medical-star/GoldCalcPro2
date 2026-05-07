import React from 'react';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { Check } from 'lucide-react';

const langLabels = { qq: 'Qaraqalpaq', uz: "O'zbek", ru: 'Русский', en: 'English' };

/**
 * Mobile-friendly language picker as a bottom sheet (Drawer).
 * On desktop, renders a normal <select>-style trigger that opens the Drawer too
 * (the Drawer handles its own open state via `open` prop).
 */
export default function LangBottomSheet({ open, onOpenChange, lang, changeLang, triggerClassName = '' }) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader className="pb-2">
          <DrawerTitle className="text-base">Select Language</DrawerTitle>
        </DrawerHeader>
        <div className="px-4 pb-6 space-y-1" style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}>
          {Object.entries(langLabels).map(([code, label]) => (
            <button
              key={code}
              onClick={() => { changeLang(code); onOpenChange(false); }}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium transition-colors
                ${code === lang
                  ? 'bg-primary/10 text-primary'
                  : 'hover:bg-muted text-foreground'
                }`}
            >
              {label}
              {code === lang && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </DrawerContent>
    </Drawer>
  );
}