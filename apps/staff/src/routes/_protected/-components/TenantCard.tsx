import { tenantUrl } from '#/lib/domain';
import type { Tenant } from '@portals/core/tenants/schema';
import { Button } from '@portals/ui/components/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@portals/ui/components/card';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@portals/ui/components/dialog';
import { themeVars } from '@portals/ui/utils/page-theme';
import { Loader2, Trash2 } from 'lucide-react';

export const cardClass =
  'gap-6 border text-base shadow-sm ring-0 [--card-spacing:--spacing(6)]';

const createdDate = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC' });

interface TenantCardProps {
  tenant: Tenant;
  isDeleting: boolean;
  onDelete: () => void;
}

export function TenantCard({ tenant, isDeleting, onDelete }: TenantCardProps) {
  return (
    <Card
      style={themeVars(tenant.theme)}
      className={`${cardClass} bg-linear-to-b from-page-from to-page-to text-page-foreground`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl leading-none font-semibold">
            {tenant.subdomain}
          </CardTitle>
          <Dialog>
            <DialogTrigger
              disabled={isDeleting}
              render={
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-label={`Delete ${tenant.subdomain}`}
                  className="text-page-foreground/70 hover:bg-page-foreground/10 hover:text-page-foreground"
                />
              }
            >
              {isDeleting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Trash2 className="h-5 w-5" />
              )}
            </DialogTrigger>
            <DialogContent showCloseButton={false}>
              <DialogHeader>
                <DialogTitle>Delete {tenant.subdomain}?</DialogTitle>
                <DialogDescription>
                  The subdomain and its settings will be permanently deleted.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>
                  Cancel
                </DialogClose>
                <DialogClose
                  render={<Button variant="destructive" />}
                  onClick={onDelete}
                >
                  Delete
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="text-4xl">{tenant.emoji}</div>
          <div className="text-sm text-page-foreground/70">
            Created: {createdDate.format(tenant.createdAt)}
          </div>
        </div>
        <div className="mt-4">
          <a
            href={tenantUrl(tenant.subdomain)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium underline-offset-4 hover:underline"
          >
            Visit subdomain →
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
