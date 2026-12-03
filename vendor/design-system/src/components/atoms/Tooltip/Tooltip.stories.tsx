import { useId, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import Tooltip from './Tooltip';
import { ComponentTokens } from '@docs/token-blocks';

const meta = {
  title: 'Components/Atoms/Tooltip',
  component: Tooltip,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'Short hint on a dark surface, with an arrow pointing at the element above it.',
          '',
          'The component only draws the bubble — placing it and deciding when to show it is up',
          'to the caller, as in the trigger example below. `Input` uses it for its typing hint.',
        ].join('\n'),
      },
    },
  },
  argTypes: {
    type: {
      control: 'inline-radio',
      options: ['primary', 'secondary'],
      description: 'Secondary is the smaller, fully rounded bubble.',
      table: { defaultValue: { summary: 'primary' } },
    },
    children: { control: 'text' },
  },
  args: {
    children: 'Tooltip',
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: {
    type: 'secondary',
  },
};

export const WithTrigger: Story = {
  render: ({ children, ...rest }) => {
    const tooltipId = useId();
    const [open, setOpen] = useState(false);

    return (
      <div
        style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}
        onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
      >
        <button
          type="button"
          aria-describedby={open ? tooltipId : undefined}
          onPointerEnter={() => setOpen(true)}
          onPointerLeave={() => setOpen(false)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
        >
          Hover or focus me
        </button>
        {open && (
          <Tooltip {...rest} id={tooltipId}>
            {children}
          </Tooltip>
        )}
      </div>
    );
  },
};

export const Tokens: Story = {
  render: () => <ComponentTokens collection="atoms" component="tooltip" />,
};
