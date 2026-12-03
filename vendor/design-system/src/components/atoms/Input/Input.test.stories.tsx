import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import Input from './Input'
import { ROOT_PROPS, expectRootProps, testRef, type Spies } from '@/utils/testing'

type Args = Spies<'onBlur' | 'onChange' | 'onFocus' | 'onSubmit'>

const meta = {
  title: 'Tests/Input',
  tags: ['!dev', '!autodocs'],
  args: { onFocus: fn(), onBlur: fn(), onChange: fn() },
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

const ref = testRef<HTMLInputElement>()

export const Conventions: Story = {
  render: (args) => <Input ref={ref} aria-label="Email" {...ROOT_PROPS} {...args} />,
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Email' })
    await expect(ref.current).toBe(input)
    await expect(input).toHaveAttribute('type', 'text')
    await expectRootProps(canvasElement)
    await userEvent.type(input, 'hi')
    await expect(input).toHaveValue('hi')
    await expect(args.onChange).toHaveBeenCalledTimes(2)
  },
}

export const ErrorIsAnnounced: Story = {
  render: () => <Input aria-label="Email" aria-describedby="hint" error="Enter a full address" />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Email' })
    await expect(input).toBeInvalid()
    // The consumer's description is kept next to the error.
    await expect(input.getAttribute('aria-describedby')).toMatch(/^hint /)
    await expect(input).toHaveAccessibleDescription('Enter a full address')
  },
}

export const TooltipShowsWhileFocused: Story = {
  render: (args) => (
    <Input aria-label="Name" tooltip="Use your full name" onFocus={args.onFocus} onBlur={args.onBlur} />
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('tooltip')).toBeNull()
    await userEvent.tab()
    const input = canvas.getByRole('textbox', { name: 'Name' })
    await expect(input).toHaveFocus()
    await expect(canvas.getByRole('tooltip')).toHaveTextContent('Use your full name')
    await expect(input).toHaveAccessibleDescription('Use your full name')
    await userEvent.tab()
    await expect(canvas.queryByRole('tooltip')).toBeNull()
    await expect(args.onFocus).toHaveBeenCalledTimes(1)
    await expect(args.onBlur).toHaveBeenCalledTimes(1)
  },
}

export const DisabledTakesNoInput: Story = {
  render: () => <Input aria-label="Email" disabled />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Email' })
    await expect(input).toBeDisabled()
    await userEvent.type(input, 'x', { pointerEventsCheck: 0 })
    await expect(input).toHaveValue('')
  },
}

export const SubmitsWithAForm: Story = {
  args: { onSubmit: fn() },
  render: (args) => (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        args.onSubmit(Object.fromEntries(new FormData(event.currentTarget)))
      }}
    >
      <Input aria-label="Email" name="email" />
      <button type="submit">Send</button>
    </form>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole('textbox', { name: 'Email' }), 'a@b.co')
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await expect(args.onSubmit).toHaveBeenCalledWith({ email: 'a@b.co' })
  },
}
