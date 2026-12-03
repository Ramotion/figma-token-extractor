import { ComponentPropsWithRef, ElementType, ReactElement, ReactNode, Ref, forwardRef } from 'react'
import clsx from 'clsx'
import { Icon } from '@/components/atoms/Icon'
import { Text } from '@/components/atoms/Text'
import styles from './Button.module.css'

export type ButtonVariant = 'primary-black' | 'primary-blue' | 'secondary' | 'ghost'

export type ButtonSize = 'xs' | 'sm' | 'default' | 'lg'

export type ButtonProps<E extends ElementType = 'button'> = {
  as?: E
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: boolean
  loading?: boolean
  disabled?: boolean
  children: ReactNode
} & Omit<ComponentPropsWithRef<E>, 'as' | 'variant' | 'size' | 'children'>

function ButtonBase<E extends ElementType = 'button'>(
  {
    as,
    variant = 'primary-black',
    size = 'default',
    icon = false,
    loading = false,
    disabled = false,
    className,
    children,
    ...rest
  }: ButtonProps<E>,
  ref: Ref<Element>
) {
  const component: ElementType = as ?? 'button'
  const native = component === 'button'
  const inactive = disabled || loading
  const { href, ...props } = rest as { href?: string }

  return <Text
    as={component}
    ref={ref}
    variant={size === 'xs' || size === 'sm' ? 'button-2' : 'button-1'}
    type={native ? 'button' : undefined}
    href={inactive ? undefined : href}
    className={clsx(
      styles.button,
      styles[`button_variant_${variant}`],
      styles[`button_size_${size}`],
      icon && styles.button_icon,
      className
    )}
    disabled={native ? inactive : undefined}
    aria-disabled={!native && inactive ? true : undefined}
    tabIndex={!native && inactive ? -1 : undefined}
    aria-busy={loading || undefined}
    {...props}
  >
    {loading && <Icon name="spinner" size="small" className={styles.button__spinner} />}
    {!(loading && icon) && children}
  </Text>
}

const Button = forwardRef(
  ButtonBase as (props: ButtonProps, ref: Ref<Element>) => ReactElement
) as <E extends ElementType = 'button'>(props: ButtonProps<E>) => ReactElement | null

;(Button as { displayName?: string }).displayName = 'Button'

export default Button
