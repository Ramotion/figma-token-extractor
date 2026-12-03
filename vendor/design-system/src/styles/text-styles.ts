/* Generated from text-styles.json by typography.build.js — do not edit. */

export const textStyles = [
  'headline-1', 'headline-2', 'headline-3', 'headline-4',
  'body-1', 'body-1-medium', 'body-1-semibold', 'body-2', 'body-2-medium', 'body-2-semibold',
  'body-3', 'body-3-medium', 'body-3-semibold', 'body-4', 'body-4-medium', 'body-4-semibold',
  'button-1', 'button-2', 'label', 'input', 'tab',
  'overline', 'link', 'code',
] as const;

export type TextStyle = (typeof textStyles)[number];

export type TextStyleGroup = 'Headline' | 'Body' | 'Controls' | 'Utility';

export const textStyleGroups: Record<TextStyleGroup, readonly TextStyle[]> = {
  Headline: [
    'headline-1', 'headline-2', 'headline-3', 'headline-4',
  ],
  Body: [
    'body-1', 'body-1-medium', 'body-1-semibold', 'body-2', 'body-2-medium', 'body-2-semibold',
    'body-3', 'body-3-medium', 'body-3-semibold', 'body-4', 'body-4-medium', 'body-4-semibold',
  ],
  Controls: [
    'button-1', 'button-2', 'label', 'input', 'tab',
  ],
  Utility: [
    'overline', 'link', 'code',
  ],
};
