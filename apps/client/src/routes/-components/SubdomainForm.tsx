import { useForm } from '@tanstack/react-form';
import { useMutation } from '@tanstack/react-query';

import type { TenantError } from '@portals/core/tenants';
import {
  DEFAULT_THEME,
  emojiSchema,
  subdomainSchema,
  tenantThemeSchema,
} from '@portals/core/tenants/schema';
import { Button } from '@portals/ui/components/button';
import { Spinner } from '@portals/ui/components/spinner';
import { MIN_CONTRAST, themeContrast } from '@portals/ui/utils/page-theme';

import { FieldMessage, showError } from '#/components/form-fields/FieldMessage';
import { IconPicker } from '#/components/form-fields/IconPicker';
import { SubdomainInput } from '#/components/form-fields/SubdomainInput';
import { ThemePicker } from '#/components/form-fields/ThemePicker';
import { ROOT_DOMAIN } from '#/lib/subdomain';
import { tenantMutations } from '#/operations/tenants';

const tenantErrorMessages: Record<TenantError, string> = {
  taken: 'This subdomain is already taken',
  'not-found': 'This subdomain no longer exists',
};

export function SubdomainForm() {
  const mutation = useMutation(tenantMutations.create());

  const form = useForm({
    defaultValues: {
      subdomain: '',
      emoji: '',
      theme: DEFAULT_THEME,
    },
    onSubmit: async ({ value }) => {
      try {
        const result = await mutation.mutateAsync(value);

        if (!result.ok) {
          form.setFieldMeta('subdomain', (meta) => ({
            ...meta,
            errorMap: {
              ...meta.errorMap,
              onSubmit: { message: tenantErrorMessages[result.error] },
            },
          }));
          return;
        }

        window.location.assign(result.redirectUrl);
      } catch (error) {
        console.error('createTenant failed', error);
      }
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className='space-y-4'
    >
      <form.Field
        name='subdomain'
        validators={{
          onChange: subdomainSchema,
        }}
      >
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
              description='Letters, numbers, and hyphens; 3 to 63 characters'
            />
          </div>
        )}
      </form.Field>

      <form.Field
        validators={{
          onChange: emojiSchema,
        }}
        name='emoji'
      >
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

      {mutation.error && (
        <p className='text-sm text-red-500'>
          Something went wrong. Please try again.
        </p>
      )}

      <form.Subscribe
        selector={(state) => ({
          canSubmit: state.canSubmit,
          isSubmitting: state.isSubmitting,
          isFilled: state.values.subdomain !== '' && state.values.emoji !== '',
        })}
      >
        {({ canSubmit, isSubmitting, isFilled }) => (
          <Button
            type='submit'
            size='lg'
            className='w-full rounded-md px-4 shadow-xs hover:bg-primary/90'
            disabled={!canSubmit || !isFilled}
          >
            {isSubmitting ? <Spinner /> : 'Create Subdomain'}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
