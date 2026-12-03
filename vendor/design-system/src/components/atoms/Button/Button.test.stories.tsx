import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import Button from './Button'
import { Icon } from '@/components/atoms/Icon'
import { ROOT_PROPS, expectRootProps, testRef, type Spies } from '@/utils/testing'

type Args = Spies<'onClick'>

const meta = {
  title: 'Tests/Button',
  tags: ['!dev', '!autodocs'],
  args: { onClick: fn() },
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

const ref = testRef<HTMLButtonElement>()

export const Conventions: Story = {
  render: (args) => <Button ref={ref} {...ROOT_PROPS} {...args}>Save</Button>,
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Save' })
    await expect(ref.current).toBe(button)
    await expect(button).toHaveAttribute('type', 'button')
    await expectRootProps(canvasElement)
  },
}

export const Clicks: Story = {
  render: (args) => <Button {...args}>Save</Button>,
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Save' }))
    await expect(args.onClick).toHaveBeenCalledTimes(1)
  },
}

export const DisabledDoesNotClick: Story = {
  render: (args) => <Button disabled {...args}>Save</Button>,
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Save' })
    await expect(button).toBeDisabled()
    await userEvent.click(button, { pointerEventsCheck: 0 })
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

export const LoadingIsBusyAndInert: Story = {
  render: (args) => <Button loading {...args}>Save</Button>,
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Save' })
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await expect(button).toBeDisabled()
    await userEvent.click(button, { pointerEventsCheck: 0 })
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

export const LoadingIconButtonShowsOnlySpinner: Story = {
  render: () => (
    <Button icon loading aria-label="Add">
      <Icon name="plus" data-testid="plus" />
    </Button>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByTestId('plus')).toBeNull()
    await expect(canvasElement.querySelectorAll('svg')).toHaveLength(1)
  },
}

export const AsLink: Story = {
  render: () => (
    <Button as="a" href="/docs">
      Docs
    </Button>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Docs' })
    await expect(link).toHaveAttribute('href', '/docs')
    await expect(link).not.toHaveAttribute('type')
  },
}

export const DisabledLinkLeavesTabOrder: Story = {
  render: () => (
    <Button as="a" href="/docs" disabled>
      Docs
    </Button>
  ),
  play: async ({ canvasElement }) => {
    const link = canvasElement.querySelector('a')!
    await expect(link).not.toHaveAttribute('href')
    await expect(link).toHaveAttribute('aria-disabled', 'true')
    await expect(link).toHaveAttribute('tabindex', '-1')
  },
}
