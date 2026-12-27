import { MenuItem, Popover } from '@openheygen/ui-theme';
import { Ellipsis, type LucideIcon } from 'lucide-react';

export interface CardAction { label: string; icon: LucideIcon; onSelect: () => void; danger?: boolean; disabled?: boolean }
export function CardMenu({ name, actions, className = '' }: { name: string; actions: CardAction[]; className?: string }) {
  return <Popover menu label={`More for ${name}`} title="More" align="end" width={206}
    className={`icon-btn pg-more ${className}`} trigger={<Ellipsis size={18} />}>
    {(close) => actions.map(({ label, icon: Icon, onSelect, danger, disabled }) =>
      <MenuItem key={label} icon={<Icon size={17} />} danger={danger} disabled={disabled}
        onClick={() => { close(); onSelect(); }}>{label}</MenuItem>)}
  </Popover>;
}
