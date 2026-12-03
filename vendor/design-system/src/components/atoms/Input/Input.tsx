import {
  ComponentPropsWithoutRef,
  FocusEvent,
  PointerEvent,
  ReactNode,
  forwardRef,
  useId,
  useRef,
  useState,
} from 'react'
import clsx from 'clsx'
import { Text } from '@/components/atoms/Text'
import Tooltip from '@/components/atoms/Tooltip/Tooltip'
import styles from './Input.module.css'

export interface InputProps extends Omit<ComponentPropsWithoutRef<'input'>, 'style'> {
  tooltip?: ReactNode
  error?: ReactNode
  style?: ComponentPropsWithoutRef<'span'>['style']
}

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    tooltip,
    error,
    disabled = false,
    className,
    style,
    onFocus,
    onBlur,
    onPointerDown,
    'aria-describedby': describedByProp,
    ...rest
  },
  ref
) {
  const id = useId()
  const tooltipId = `${id}-tooltip`
  const errorId = `${id}-error`
  const pointerDownRef = useRef(false)
  const [focus, setFocus] = useState<'pointer' | 'keyboard' | null>(null)

  function handlePointerDown(event: PointerEvent<HTMLInputElement>) {
    onPointerDown?.(event)
    pointerDownRef.current = true
  }

  function handleFocus(event: FocusEvent<HTMLInputElement>) {
    onFocus?.(event)
    setFocus(pointerDownRef.current ? 'pointer' : 'keyboard')
    pointerDownRef.current = false
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    onBlur?.(event)
    pointerDownRef.current = false
    setFocus(null)
  }

  const tooltipVisible = Boolean(tooltip) && focus !== null
  const describedBy =
    clsx(describedByProp, error && errorId, tooltipVisible && tooltipId) || undefined

  return <span
    className={clsx(
      styles.input,
      error && styles.input_error,
      focus === 'keyboard' && styles.input_focus,
      className
    )}
    style={style}
  >
    <span className={styles.input__control}>
      <Text
        as="input"
        ref={ref}
        variant="body-1"
        type="text"
        className={styles.input__field}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onPointerDown={handlePointerDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...rest}
      />
      {tooltipVisible && (
        <Tooltip id={tooltipId} className={styles.input__tooltip}>
          {tooltip}
        </Tooltip>
      )}
    </span>
    {Boolean(error) && (
      <Text as="span" variant="body-4" id={errorId} className={styles.input__error}>
        {error}
      </Text>
    )}
  </span>
})

export default Input
