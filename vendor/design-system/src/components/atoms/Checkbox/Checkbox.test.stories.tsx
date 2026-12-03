import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import Checkbox from './Checkbox'
import { ROOT_PROPS, expectRootProps, testRef, type Spies } from '@/utils/testing'

type Args = Spies<'onChange' | 'onSubmit'>

const meta = {
  title: 'Tests/Checkbox',
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

const ref = testRef<HTMLInputElement>()

export const LabelTogglesTheNativeInput: Story = {
  render: (args) => (
    <Checkbox ref={ref} description="Once a week" onChange={args.onChange} {...ROOT_PROPS}>
      Newsletter
    </Checkbox>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const checkbox = canvas.getByRole('checkbox', { name: /Newsletter/ })
    await expect(ref.current).toBe(checkbox)
    await expectRootProps(canvasElement)
    await userEvent.click(canvas.getByText('Newsletter'))
    await expect(checkbox).toBeChecked()
    await userEvent.keyboard(' ')
    await expect(checkbox).not.toBeChecked()
    await expect(args.onChange).toHaveBeenCalledTimes(2)
  },
}

export const IndeterminateIsADomFlag: Story = {
  render: () => <Checkbox indeterminate>Select all</Checkbox>,
  play: async ({ canvasElement }) => {
    const checkbox = within(canvasElement).getByRole<HTMLInputElement>('checkbox', { name: 'Select all' })
    await expect(checkbox.indeterminate).toBe(true)
    await expect(checkbox).toBePartiallyChecked()
  },
}

export const DisabledCannotToggle: Story = {
  render: (args) => (
    <Checkbox disabled onChange={args.onChange}>
      Locked
    </Checkbox>
  ),
  play: async ({ canvasElement, args }) => {
    const checkbox = within(canvasElement).getByRole('checkbox', { name: 'Locked' })
    await expect(checkbox).toBeDisabled()
    await userEvent.click(checkbox, { pointerEventsCheck: 0 })
    await expect(checkbox).not.toBeChecked()
    await expect(args.onChange).not.toHaveBeenCalled()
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
      <Checkbox name="terms" value="yes">
        I agree
      </Checkbox>
      <button type="submit">Send</button>
    </form>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('checkbox', { name: 'I agree' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await expect(args.onSubmit).toHaveBeenCalledWith({ terms: 'yes' })
  },
}
