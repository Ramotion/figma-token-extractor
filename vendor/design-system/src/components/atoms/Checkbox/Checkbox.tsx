import { ComponentPropsWithoutRef, ReactNode, forwardRef, useEffect, useRef } from 'react'
import clsx from 'clsx'
import { Icon } from '@/components/atoms/Icon'
import { Text } from '@/components/atoms/Text'
import { mergeRefs } from '@/utils/mergeRefs'
import styles from './Checkbox.module.css'

export interface CheckboxProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'style'> {
  description?: ReactNode
  indeterminate?: boolean
  style?: ComponentPropsWithoutRef<'label'>['style']
  children?: ReactNode
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { description, indeterminate = false, disabled = false, className, style, children, ...rest },
  ref
) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  }, [indeterminate])

  return <label
    className={clsx(
      styles.checkbox,
      description && styles['checkbox_with-description'],
      disabled && styles.checkbox_disabled,
      className
    )}
    style={style}
  >
    <input
      ref={mergeRefs(inputRef, ref)}
      type="checkbox"
      className={styles.checkbox__input}
      disabled={disabled}
      {...rest}
    />
    <span className={styles.checkbox__box}>
      <Icon
        name={indeterminate ? 'minus' : 'check'}
        size="small"
        className={styles.checkbox__mark}
      />
    </span>
    {Boolean(children || description) && (
      <span className={styles.checkbox__content}>
        {Boolean(children) && (
          <Text as="span" variant="body-1" className={styles.checkbox__label}>
            {children}
          </Text>
        )}
        {Boolean(description) && (
          <Text as="span" variant="body-2" className={styles.checkbox__description}>
            {description}
          </Text>
        )}
      </span>
    )}
  </label>
})

export default Checkbox
