import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import Text from './Text'
import { ROOT_PROPS, expectRootProps, testRef } from '@/utils/testing'

const meta = {
  title: 'Tests/Text',
  tags: ['!dev', '!autodocs'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const ref = testRef<HTMLParagraphElement>()

export const DefaultsToBody1Paragraph: Story = {
  render: () => (
    <Text ref={ref} {...ROOT_PROPS}>
      Hello
    </Text>
  ),
  play: async ({ canvasElement }) => {
    const p = within(canvasElement).getByText('Hello')
    await expect(p.tagName).toBe('P')
    await expect(p).toHaveClass('body-1')
    await expect(ref.current).toBe(p)
    await expectRootProps(canvasElement)
  },
}

export const RendersAnyElementWithItsStyle: Story = {
  render: () => (
    <Text as="h2" variant="headline-1">
      Title
    </Text>
  ),
  play: async ({ canvasElement }) => {
    const heading = within(canvasElement).getByRole('heading', { level: 2, name: 'Title' })
    await expect(heading).toHaveClass('headline-1')
    await expect(heading).not.toHaveClass('body-1')
    // The text style class sets the font size; the component's own module adds none.
    await expect(getComputedStyle(heading).fontSize).toBe(
      getComputedStyle(document.documentElement).getPropertyValue('--primitive-typography-font-size-24').trim(),
    )
  },
}
