import { getContrastRatio } from '../components/color-picker';

export interface PageTheme {
  from: string;
  to: string;
}

const LIGHT = '#ffffff';
const DARK = '#0a0a0a';

export function readableForeground(theme: PageTheme): string {
  return worstContrast(DARK, theme) >= worstContrast(LIGHT, theme)
    ? DARK
    : LIGHT;
}

export const MIN_CONTRAST = 3;

export function themeContrast(theme: PageTheme): number {
  return worstContrast(readableForeground(theme), theme);
}

function worstContrast(text: string, { from, to }: PageTheme): number {
  return Math.min(
    getContrastRatio(text, from) ?? 0,
    getContrastRatio(text, to) ?? 0,
  );
}

export function themeVars(theme: PageTheme): Record<string, string> {
  return {
    '--page-from': theme.from,
    '--page-to': theme.to,
    '--page-foreground': readableForeground(theme),
  };
}
