import type { Meta, StoryObj } from '@storybook/react-vite';
import Checkbox from './Checkbox';
import { ComponentTokens } from '@docs/token-blocks';

const meta = {
  title: 'Components/Atoms/Checkbox',
  component: Checkbox,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'Checkbox with an optional description under the label.',
          '',
          'Built on a native `<input type="checkbox">`, so it works inside forms and with',
          'assistive technology; the visible box is styled next to it. Everything a native',
          'checkbox accepts (`checked`, `defaultChecked`, `name`, `onChange`, …) is passed through.',
        ].join('\n'),
      },
    },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Label next to the box.',
    },
    description: {
      control: 'text',
      description: 'Secondary line under the label. Aligns the box to the first line.',
    },
    indeterminate: {
      control: 'boolean',
      description: 'Partially checked look. Sets the DOM `indeterminate` flag on the input.',
      table: { defaultValue: { summary: 'false' } },
    },
    disabled: { control: 'boolean' },
    defaultChecked: { control: 'boolean' },
  },
  args: {
    children: 'Label',
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checked: Story = {
  args: {
    defaultChecked: true,
  },
};

export const Indeterminate: Story = {
  args: {
    indeterminate: true,
  },
};

export const WithDescription: Story = {
  args: {
    description: 'Description',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

export const States: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16 }}>
      <Checkbox {...args} />
      <Checkbox {...args} defaultChecked />
      <Checkbox {...args} description="Description" />
      <Checkbox {...args} disabled />
      <Checkbox {...args} disabled defaultChecked />
    </div>
  ),
};

export const Tokens: Story = {
  render: () => <ComponentTokens collection="atoms" component="checkbox" />,
};
