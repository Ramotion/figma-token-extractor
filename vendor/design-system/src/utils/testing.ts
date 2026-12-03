import { createRef, RefObject } from 'react'
import { expect, fn } from 'storybook/test'

// Shared checks for the behaviour tests (*.test.stories.tsx). Not exported from the package.

/** Props a consumer would pass to restyle a component; they must land on its root element. */
export const ROOT_PROPS = {
  className: 'consumer-class',
  style: { marginTop: 7 },
} as const

/** Story args holding `fn()` spies, typed so handlers are checked against the component's props. */
type Spy = ReturnType<typeof fn<(...args: unknown[]) => void>>
export type Spies<Name extends string> = Record<Name, Spy>

/** The rendered component's root: the first element inside the story canvas. */
function rootOf(canvasElement: HTMLElement): HTMLElement {
  const root = canvasElement.firstElementChild
  if (!(root instanceof HTMLElement)) throw new Error('The story rendered no root element')
  return root
}

export async function expectRootProps(canvasElement: HTMLElement) {
  const root = rootOf(canvasElement)
  await expect(root).toHaveClass(ROOT_PROPS.className)
  await expect(root.style.marginTop).toBe('7px')
}

/** A ref that a story passes to the component and its play function reads back. */
export function testRef<T extends Element>(): RefObject<T | null> {
  return createRef<T>()
}
