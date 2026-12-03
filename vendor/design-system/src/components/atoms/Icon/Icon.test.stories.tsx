import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import Icon, { iconNames } from './Icon'
import { ROOT_PROPS, testRef } from '@/utils/testing'

const meta = {
  title: 'Tests/Icon',
  tags: ['!dev', '!autodocs'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const ref = testRef<SVGSVGElement>()

export const DecorativeByDefault: Story = {
  render: () => <Icon ref={ref} name="star" {...ROOT_PROPS} />,
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('svg')!
    await expect(ref.current).toBe(svg)
    await expect(svg).toHaveAttribute('aria-hidden', 'true')
    await expect(svg).toHaveAttribute('focusable', 'false')
    await expect(svg).toHaveAttribute('viewBox', '0 0 24 24')
    await expect(svg).toHaveClass(ROOT_PROPS.className)
  },
}

export const ThreeSizes: Story = {
  render: () => (
    <div>
      <Icon name="star" size="small" />
      <Icon name="star" size="medium" />
      <Icon name="star" size="large" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const widths = [...canvasElement.querySelectorAll('svg')].map((svg) => svg.getBoundingClientRect().width)
    await expect(widths).toEqual([16, 20, 24])
  },
}

export const ColorOverridesTone: Story = {
  render: () => <Icon name="heart" color="rgb(1, 2, 3)" />,
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('svg')!
    await expect(svg.style.getPropertyValue('--icon-color')).toBe('rgb(1, 2, 3)')
    await expect(getComputedStyle(svg).color).toBe('rgb(1, 2, 3)')
  },
}

export const EveryIconHasArtwork: Story = {
  render: () => (
    <div>
      {iconNames.map((name) => (
        <Icon key={name} name={name} data-name={name} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const empty = [...canvasElement.querySelectorAll('svg')]
      .filter((svg) => svg.getBBox().width === 0)
      .map((svg) => svg.dataset.name)
    await expect(empty).toEqual([])
    await expect(canvasElement.querySelectorAll('svg')).toHaveLength(iconNames.length)
  },
}
