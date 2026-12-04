import { Input } from '@portals/ui/components/input';
import { Label } from '@portals/ui/components/label';

interface SubdomainInputProps {
  id: string;
  name: string;
  value: string;
  onBlur: () => void;
  onChange: (value: string) => void;
  rootDomain: string;
  invalid?: boolean;
  describedBy?: string;
}

export function SubdomainInput({
  id,
  name,
  value,
  onBlur,
  onChange,
  rootDomain,
  invalid,
  describedBy,
}: SubdomainInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Subdomain</Label>
      <div className="flex items-center">
        <div className="relative flex-1">
          <Input
            id={id}
            name={name}
            value={value}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            onBlur={onBlur}
            onChange={(e) => onChange(e.target.value)}
            placeholder="your-subdomain"
            className="h-9 w-full rounded-md rounded-r-none px-3 shadow-xs focus:z-10"
          />
        </div>
        <span className="flex min-h-[36px] items-center rounded-r-md border border-l-0 border-input bg-gray-100 px-3 text-gray-500">
          .{rootDomain}
        </span>
      </div>
    </div>
  );
}
