import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import Tooltip from './Tooltip'
import { ROOT_PROPS, expectRootProps, testRef } from '@/utils/testing'

const meta = {
  title: 'Tests/Tooltip',
  tags: ['!dev', '!autodocs'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const ref = testRef<HTMLSpanElement>()

export const Conventions: Story = {
  render: () => (
    <Tooltip ref={ref} id="hint" {...ROOT_PROPS}>
      Copied
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    const tooltip = within(canvasElement).getByRole('tooltip')
    await expect(tooltip).toHaveTextContent('Copied')
    await expect(tooltip).toHaveAttribute('id', 'hint')
    await expect(ref.current).toBe(tooltip)
    await expectRootProps(canvasElement)
  },
}

export const SecondaryIsAPill: Story = {
  render: () => (
    <div>
      <Tooltip>Primary</Tooltip>
      <Tooltip type="secondary">Secondary</Tooltip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [primary, secondary] = within(canvasElement).getAllByRole('tooltip')
    await expect(getComputedStyle(secondary).borderRadius).not.toBe(getComputedStyle(primary).borderRadius)
    await expect(getComputedStyle(secondary).paddingLeft).not.toBe(getComputedStyle(primary).paddingLeft)
  },
}
