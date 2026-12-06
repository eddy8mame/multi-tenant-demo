import { Smile } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@portals/ui/components/button';
import {
  EmojiPicker,
  EmojiPickerSearch,
  EmojiPickerContent,
  EmojiPickerFooter,
} from '@portals/ui/components/emoji-picker';
import { Label } from '@portals/ui/components/label';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@portals/ui/components/popover';

interface IconPickerProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
}

export function IconPicker({
  id,
  value: icon,
  invalid,
  describedBy,
  onChange,
}: IconPickerProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const handleEmojiSelect = ({ emoji }: { emoji: string }) => {
    onChange(emoji);
    setIsPickerOpen(false);
  };

  return (
    <div className='space-y-2'>
      <Label htmlFor={id}>Icon</Label>
      <div className='flex flex-col gap-2'>
        <div className='flex items-center gap-2'>
          <div className='flex flex-1 flex-row items-center justify-between gap-6 rounded-md border border-input bg-card p-2 text-card-foreground shadow-sm'>
            <div className='flex min-h-[40px] min-w-[40px] items-center pl-[14px] select-none'>
              {icon ? (
                <span className='text-3xl'>{icon}</span>
              ) : (
                <span className='text-sm font-normal text-gray-400'>
                  No icon selected
                </span>
              )}
            </div>
            <Popover open={isPickerOpen} onOpenChange={setIsPickerOpen}>
              <PopoverTrigger
                id={id}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                render={
                  <Button
                    type='button'
                    variant='outline'
                    className='ml-auto rounded-sm px-2.5 shadow-xs'
                  >
                    <Smile className='mr-2 h-4 w-4' />
                    Select Emoji
                  </Button>
                }
              />
              <PopoverContent
                className='w-[256px] p-0'
                align='end'
                sideOffset={5}
              >
                <EmojiPicker
                  className='h-[300px] w-[256px]'
                  onEmojiSelect={handleEmojiSelect}
                >
                  <EmojiPickerSearch />
                  <EmojiPickerContent />
                  <EmojiPickerFooter />
                </EmojiPicker>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>
    </div>
  );
}
