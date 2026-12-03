import type { Meta, StoryObj } from '@storybook/react-vite';
import Button, { ButtonSize, ButtonVariant } from './Button';
import { Icon } from '@/components/atoms/Icon';
import { Text } from '@/components/atoms/Text';
import { ComponentTokens } from '@docs/token-blocks';

const variants: ButtonVariant[] = ['primary-black', 'primary-blue', 'secondary', 'ghost'];
const sizes: ButtonSize[] = ['xs', 'sm', 'default', 'lg'];

const meta = {
  title: 'Components/Atoms/Button',
  component: Button,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'Action trigger in four colour treatments and four heights.',
          '',
          'Hover, pressed and focus states are handled in CSS: pressed reacts to `:active`,',
          'the turquoise focus ring only appears for keyboard focus. `loading` shows a spinner',
          'and blocks interaction, so it does not need to be combined with `disabled`.',
          '',
          'Pass `as` to render something other than a `<button>` — `as="a"` with an `href`, or a',
          'router link component. Disabled non-button elements drop their `href` and get',
          '`aria-disabled` instead.',
        ].join('\n'),
      },
    },
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: variants,
      description: 'Colour treatment.',
      table: { defaultValue: { summary: 'primary-black' } },
    },
    size: {
      control: 'inline-radio',
      options: sizes,
      description: 'Height of the button: 24, 28, 32 or 40 px.',
      table: { defaultValue: { summary: 'default' } },
    },
    icon: {
      control: 'boolean',
      description: 'Square icon-only button. Pass a single `<Icon>` as children.',
      table: { defaultValue: { summary: 'false' } },
    },
    loading: {
      control: 'boolean',
      description: 'Replaces interaction with a spinner. Implies `disabled`.',
      table: { defaultValue: { summary: 'false' } },
    },
    disabled: { control: 'boolean' },
    as: { description: 'Element or component to render. Defaults to `button`.' },
    children: { control: 'text' },
  },
  args: {
    children: 'Button',
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story: 'Every colour treatment. `ghost` has no background until it is hovered.',
      },
    },
  },
  render: ({ children, ...rest }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {variants.map((variant) => (
        <Button key={variant} {...rest} variant={variant}>
          {children}
        </Button>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story: 'Heights are shared with the icon-only button, so the two line up in a row.',
      },
    },
  },
  render: ({ children, ...rest }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {sizes.map((size) => (
        <Button key={size} {...rest} size={size}>
          {children}
        </Button>
      ))}
      {sizes.map((size) => (
        <Button key={`icon-${size} {...rest}`} icon size={size} aria-label="Add">
          <Icon name="plus" size="small" />
        </Button>
      ))}
    </div>
  ),
};

export const IconOnly: Story = {
  args: {
    icon: true,
    children: <Icon name="plus" size="small" />,
    'aria-label': 'Add',
  },
};

export const Loading: Story = {
  args: {
    loading: true,
  },
};

export const Link: Story = {
  args: {
    as: 'a',
    href: 'https://ramotion.com',
    target: '_blank',
    children: 'Link button',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

export const AllStates: Story = {
  name: 'All states',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story: 'The full matrix from Figma: every variant against every state.',
      },
    },
  },
  render: ({ children, ...rest }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {variants.map((variant) => (
        <div key={variant} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Text as="div" variant="body-3" style={{ color: 'var(--semantic-text-secondary)' }}>
            {variant}
          </Text>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Button {...rest} variant={variant}>
              {children}
            </Button>
            <Button {...rest} variant={variant} loading>
              {children}
            </Button>
            <Button {...rest} variant={variant} disabled>
              {children}
            </Button>
            <Button {...rest} variant={variant} icon aria-label="Add">
              <Icon name="plus" size="small" />
            </Button>
            <Button {...rest} variant={variant} icon loading aria-label="Add">
              <Icon name="plus" size="small" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  ),
};

export const Tokens: Story = {
  render: () => <ComponentTokens collection="atoms" component="button" />,
};
