import { ComponentPropsWithoutRef, ReactNode, forwardRef } from 'react'
import clsx from 'clsx'
import { Text } from '@/components/atoms/Text'
import styles from './Tooltip.module.css'

export interface TooltipProps extends ComponentPropsWithoutRef<'span'> {
  type?: 'primary' | 'secondary'
  children: ReactNode
}

const Tooltip = forwardRef<HTMLSpanElement, TooltipProps>(function Tooltip(
  { type = 'primary', className, children, ...rest },
  ref
) {
  return <Text
    as="span"
    ref={ref}
    variant="body-2"
    role="tooltip"
    className={clsx(
      styles.tooltip,
      type === 'secondary' && styles.tooltip_type_secondary,
      className
    )}
    {...rest}
  >
    {children}
  </Text>
})

export default Tooltip
