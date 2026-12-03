import type { Meta, StoryObj } from '@storybook/react-vite';
import Input from './Input';
import { Text } from '@/components/atoms/Text';
import { ComponentTokens } from '@docs/token-blocks';

const meta = {
  title: 'Components/Atoms/Input',
  component: Input,
  parameters: {
    docs: {
      description: {
        component: [
          'Single-line text field with an optional tooltip and error message.',
          '',
          'Wraps a native `<input>`, so `type`, `value`, `onChange` and the rest pass through.',
          'Clicking the field gives it the blue pressed border, tabbing into it gives the',
          'turquoise focus ring — the two are told apart by how the field was focused.',
        ].join('\n'),
      },
    },
  },
  argTypes: {
    tooltip: {
      control: 'text',
      description: 'Shown under the field while it has focus.',
    },
    error: {
      control: 'text',
      description: 'Turns the border red and prints the message under the field.',
    },
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  args: {
    placeholder: 'Label',
    'aria-label': 'Label',
  },
  decorators: [
    (Story) => (
      <div style={{ width: 300 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Filled: Story = {
  args: {
    defaultValue: 'Input Text',
  },
};

export const WithTooltip: Story = {
  args: {
    tooltip: 'Tooltip',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: 'Input Text',
  },
};

export const Error: Story = {
  args: {
    defaultValue: 'Input Text',
    error: 'Error',
  },
};

export const States: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Text as="div" variant="body-3" style={{ color: 'var(--semantic-text-secondary)' }}>
        Hover the field for the grey border, click it for the blue one, tab into it for the
        turquoise focus ring.
      </Text>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Input {...args} tooltip="Tooltip" />
        <Input {...args} defaultValue="Input Text" tooltip="Tooltip" />
        <Input {...args} disabled />
        <Input {...args} defaultValue="Input Text" error="Error" />
      </div>
    </div>
  ),
};

export const Tokens: Story = {
  render: () => <ComponentTokens collection="atoms" component="input" />,
};
