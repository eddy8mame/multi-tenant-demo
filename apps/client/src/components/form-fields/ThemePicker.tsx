import type { TenantTheme } from '@portals/core/tenants/schema';
import {
  ColorPicker,
  ColorPickerContent,
  ColorPickerTrigger,
} from '@portals/ui/components/color-picker';
import { Label } from '@portals/ui/components/label';
import { themeVars } from '@portals/ui/utils/page-theme';

interface ThemePickerProps {
  id: string;
  value: TenantTheme;
  onChange: (value: TenantTheme) => void;
  preview: { subdomain: string; emoji: string; rootDomain: string };
  describedBy?: string;
}

export function ThemePicker({
  id,
  value,
  onChange,
  preview,
  describedBy,
}: ThemePickerProps) {
  const set = (stop: keyof TenantTheme) => (color: string | null) => {
    if (color) onChange({ ...value, [stop]: color });
  };

  return (
    <div className='space-y-2'>
      <Label id={`${id}-label`}>Theme</Label>
      <div
        aria-hidden
        style={themeVars(value)}
        className='flex h-28 flex-col items-center justify-center rounded-md border border-input bg-linear-to-b from-page-from to-page-to text-page-foreground shadow-sm'
      >
        <span className='text-3xl'>{preview.emoji || '🙂'}</span>
        <span className='mt-1 text-sm font-semibold'>
          {preview.subdomain || 'your-subdomain'}.{preview.rootDomain}
        </span>
      </div>

      <div className='grid grid-cols-2 gap-2'>
        {(['from', 'to'] as const).map((stop) => (
          <div key={stop} className='space-y-1'>
            <span
              id={`${id}-${stop}-label`}
              className='block text-xs text-gray-500'
            >
              {stop === 'from' ? 'Top' : 'Bottom'}
            </span>
            <ColorPicker
              id={`${id}-${stop}`}
              value={value[stop]}
              onValueChange={set(stop)}
              aria-labelledby={`${id}-label ${id}-${stop}-label`}
              aria-describedby={describedBy}
            >
              <ColorPickerTrigger className='h-9 w-full justify-between rounded-md shadow-xs' />
              <ColorPickerContent
                side={stop === 'from' ? 'left' : 'right'}
                align='center'
                sideOffset={8}
              />
            </ColorPicker>
          </div>
        ))}
      </div>
    </div>
  );
}
