import { ComponentPropsWithRef, ElementType, ReactElement, Ref, forwardRef } from 'react'
import clsx from 'clsx'
import { TextStyle } from '@/styles/text-styles'
import styles from './Text.module.css'

export type TextProps<E extends ElementType = 'p'> = {
  as?: E
  variant?: TextStyle
} & Omit<ComponentPropsWithRef<E>, 'as' | 'variant'>

function TextBase<E extends ElementType = 'p'>(
  { as, variant = 'body-1', className, ...rest }: TextProps<E>,
  ref: Ref<Element>
) {
  const Component: ElementType = as ?? 'p'

  return <Component ref={ref} className={clsx(styles.text, variant, className)} {...rest} />
}

const Text = forwardRef(TextBase as (props: TextProps, ref: Ref<Element>) => ReactElement) as <
  E extends ElementType = 'p'
>(props: TextProps<E>) => ReactElement | null

;(Text as { displayName?: string }).displayName = 'Text'

export default Text
