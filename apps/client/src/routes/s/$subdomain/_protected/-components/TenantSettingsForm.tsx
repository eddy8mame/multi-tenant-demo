import { useForm } from '@tanstack/react-form';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import type { TenantError } from '@portals/core/tenants';
import {
  emojiSchema,
  subdomainSchema,
  tenantThemeSchema,
} from '@portals/core/tenants/schema';
import type { UpdateTenantInput } from '@portals/core/tenants/schema';
import { Button } from '@portals/ui/components/button';
import { Spinner } from '@portals/ui/components/spinner';
import { MIN_CONTRAST, themeContrast } from '@portals/ui/utils/page-theme';

import { FieldMessage, showError } from '#/components/form-fields/FieldMessage';
import { IconPicker } from '#/components/form-fields/IconPicker';
import { SubdomainInput } from '#/components/form-fields/SubdomainInput';
import { ThemePicker } from '#/components/form-fields/ThemePicker';
import { ROOT_DOMAIN } from '#/lib/subdomain';
import { tenantMutations } from '#/operations/tenants';
import type { TenantVm } from '#/schema/tenants';

type Values = Pick<TenantVm, 'subdomain' | 'emoji' | 'theme'>;
type Changes = Omit<UpdateTenantInput, 'id'>;

function changesFrom(values: Values, saved: TenantVm): Changes {
  const changes: Changes = {};
  if (values.subdomain.trim().toLowerCase() !== saved.subdomain) {
    changes.subdomain = values.subdomain;
  }
  if (values.emoji !== saved.emoji) changes.emoji = values.emoji;
  if (
    values.theme.from.toLowerCase() !== saved.theme.from ||
    values.theme.to.toLowerCase() !== saved.theme.to
  ) {
    changes.theme = values.theme;
  }
  return changes;
}

const tenantErrorMessages: Record<TenantError, string> = {
  taken: 'This subdomain is already taken',
  'not-found': 'This subdomain no longer exists',
};

export function TenantSettingsForm({ tenant }: { tenant: TenantVm }) {
  const mutation = useMutation(tenantMutations.update());
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const form = useForm({
    defaultValues: {
      subdomain: tenant.subdomain,
      emoji: tenant.emoji,
      theme: tenant.theme,
    } satisfies Values,
    onSubmit: async ({ value }) => {
      setSaveError(null);
      try {
        const result = await mutation.mutateAsync({
          id: tenant.id,
          ...changesFrom(value, tenant),
        });

        if (!result.ok) {
          if (result.error === 'taken') {
            form.setFieldMeta('subdomain', (meta) => ({
              ...meta,
              errorMap: {
                ...meta.errorMap,
                onSubmit: { message: tenantErrorMessages.taken },
              },
            }));
          } else {
            setSaveError(tenantErrorMessages[result.error]);
          }
          return;
        }

        const saved = result.tenant;
        if (result.redirectUrl) {
          window.location.assign(result.redirectUrl);
          await new Promise(() => {});
        }

        form.reset({
          subdomain: saved.subdomain,
          emoji: saved.emoji,
          theme: saved.theme,
        });
        setJustSaved(true);
      } catch (error) {
        console.error('updateTenant failed', error);
        setSaveError('Something went wrong. Please try again.');
      }
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void form.handleSubmit();
      }}
      className='space-y-4'
    >
      <form.Field name='subdomain' validators={{ onChange: subdomainSchema }}>
        {(field) => (
          <div className='space-y-2'>
            <SubdomainInput
              id={field.name}
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
              rootDomain={ROOT_DOMAIN}
              invalid={showError(field.state.meta)}
              describedBy={`${field.name}-message`}
            />
            <FieldMessage
              id={`${field.name}-message`}
              meta={field.state.meta}
              description='Changing it moves your page to the new address'
            />
          </div>
        )}
      </form.Field>

      <form.Field name='emoji' validators={{ onChange: emojiSchema }}>
        {(field) => (
          <div className='space-y-2'>
            <IconPicker
              id={field.name}
              value={field.state.value}
              onChange={field.handleChange}
              invalid={showError(field.state.meta)}
              describedBy={`${field.name}-message`}
            />
            <FieldMessage
              id={`${field.name}-message`}
              meta={field.state.meta}
              description='Select an emoji to represent your subdomain'
            />
          </div>
        )}
      </form.Field>

      <form.Field name='theme' validators={{ onChange: tenantThemeSchema }}>
        {(field) => (
          <div className='space-y-2'>
            <form.Subscribe
              selector={(state) => ({
                subdomain: state.values.subdomain,
                emoji: state.values.emoji,
              })}
            >
              {({ subdomain, emoji }) => (
                <ThemePicker
                  id={field.name}
                  value={field.state.value}
                  onChange={field.handleChange}
                  preview={{ subdomain, emoji, rootDomain: ROOT_DOMAIN }}
                  describedBy={`${field.name}-message`}
                />
              )}
            </form.Subscribe>
            <FieldMessage
              id={`${field.name}-message`}
              meta={field.state.meta}
              description='Background colors for your subdomain page'
              warning={
                themeContrast(field.state.value) < MIN_CONTRAST
                  ? 'Text may be hard to read. Try two light or two dark colors'
                  : undefined
              }
            />
          </div>
        )}
      </form.Field>

      {saveError && <p className='text-sm text-red-500'>{saveError}</p>}

      <form.Subscribe
        selector={(state) => ({
          canSubmit: state.canSubmit,
          isSubmitting: state.isSubmitting,
          hasChanges: Object.keys(changesFrom(state.values, tenant)).length > 0,
        })}
      >
        {({ canSubmit, isSubmitting, hasChanges }) => (
          <Button
            type='submit'
            size='lg'
            className='w-full rounded-md px-4 shadow-xs hover:bg-primary/90'
            disabled={!canSubmit || !hasChanges}
          >
            {isSubmitting ? (
              <Spinner />
            ) : justSaved && !hasChanges ? (
              'Changes Saved'
            ) : (
              'Save Changes'
            )}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
