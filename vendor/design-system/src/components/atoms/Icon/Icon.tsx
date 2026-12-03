import { ComponentPropsWithoutRef, CSSProperties, ReactNode, forwardRef, useId } from 'react'
import clsx from 'clsx'
import styles from './Icon.module.css'

export type IconGroup = 'Arrows' | 'Actions' | 'Content' | 'Shapes' | 'Social'

export type IconName =
  | 'arrow-up' | 'arrow-down' | 'arrow-left' | 'arrow-right' | 'arrow-up-right' | 'arrow-long-up'
  | 'arrow-long-down' | 'arrow-long-right' | 'arrow-thin-left' | 'arrow-thin-right' | 'caret-up'
  | 'caret-down' | 'plus' | 'plus-thin' | 'minus' | 'close' | 'close-filled' | 'check' | 'check-thin'
  | 'copy' | 'copy-small' | 'copy-bold' | 'copy-outline' | 'upload' | 'camera' | 'link' | 'menu'
  | 'file' | 'clock' | 'info' | 'align-left' | 'align-center' | 'align-right' | 'star' | 'star-outline'
  | 'spinner' | 'circle' | 'rectangle' | 'triangle' | 'bar' | 'pentagon' | 'square' | 'heart'
  | 'linkedin' | 'twitter' | 'facebook' | 'instagram'

export type IconSize = 'small' | 'medium' | 'large'

export interface IconProps extends ComponentPropsWithoutRef<'svg'> {
  name: IconName
  size?: IconSize
  color?: string
}

interface IconDefinition {
  group: IconGroup
  tone?: string
  content: ReactNode | ((id: string) => ReactNode)
}

// Artwork is normalised to a 24x24 frame; `tone` is the colour the icon carries in Figma.
const icons: Record<IconName, IconDefinition> = {
  'arrow-up': {
    group: 'Arrows',
    content: <path
      d="M10.87 8.064L5.347 13.574 3.75 11.981 12 3.751 20.25 11.981 18.653 13.574 13.128 8.062 13.128 20.249 10.87 20.249 10.87 8.064Z"
      fill="currentColor"
    />,
  },
  'arrow-down': {
    group: 'Arrows',
    content: <path
      d="M13.13 15.935L18.653 10.425 20.25 12.018 12 20.249 3.75 12.018 5.347 10.425 10.872 15.938 10.872 3.75 13.13 3.75 13.13 15.935Z"
      fill="currentColor"
    />,
  },
  'arrow-left': {
    group: 'Arrows',
    content: <path
      d="M8.064 10.87L13.574 5.347 11.981 3.75 3.751 12 11.981 20.25 13.574 18.653 8.063 13.128 20.249 13.128 20.249 10.87 8.064 10.87Z"
      fill="currentColor"
    />,
  },
  'arrow-right': {
    group: 'Arrows',
    content: <path
      d="M15.936 10.87L10.426 5.347 12.019 3.75 20.249 12 12.019 20.25 10.426 18.653 15.938 13.128 3.751 13.128 3.751 10.87 15.936 10.87Z"
      fill="currentColor"
    />,
  },
  'arrow-up-right': {
    group: 'Arrows',
    content: <path
      d="M14.377 8.026L6.575 8.017 6.572 5.761 18.226 5.775 18.24 17.428 15.983 17.426 15.975 9.621 7.356 18.239 5.761 16.642 14.377 8.026Z"
      fill="currentColor"
    />,
  },
  'arrow-long-up': {
    group: 'Arrows',
    content: <path
      d="M10.87 4.314L5.347 9.825 3.75 8.231 12 0 20.25 8.231 18.653 9.825 13.128 4.313 13.128 23.999 10.87 23.999 10.87 4.314Z"
      fill="currentColor"
    />,
  },
  'arrow-long-down': {
    group: 'Arrows',
    content: <path
      d="M13.13 19.686L18.653 14.176 20.25 15.769 12 23.999 3.75 15.769 5.347 14.176 10.872 19.688 10.872 0 13.13 0 13.13 19.686Z"
      fill="currentColor"
    />,
  },
  'arrow-long-right': {
    group: 'Arrows',
    content: <path
      d="M19.685 10.87L14.175 5.347 15.768 3.75 23.999 12 15.768 20.25 14.175 18.653 19.688 13.128 0 13.128 0 10.87 19.685 10.87Z"
      fill="currentColor"
    />,
  },
  'arrow-thin-left': {
    group: 'Arrows',
    content: <path
      d="M5.814 10.869L11.324 5.346 9.731 3.75 1.501 12 9.731 20.25 11.324 18.653 5.812 13.128 22.499 13.128 22.499 10.869 5.814 10.869Z"
      fill="currentColor"
    />,
  },
  'arrow-thin-right': {
    group: 'Arrows',
    content: <path
      d="M18.187 10.869L12.676 5.346 14.269 3.75 22.499 12 14.269 20.25 12.676 18.653 18.188 13.128 1.501 13.128 1.501 10.869 18.187 10.869Z"
      fill="currentColor"
    />,
  },
  'caret-up': {
    group: 'Arrows',
    content: <path
      d="M12 7.5L6.804 16.5 17.196 16.5 12 7.5Z"
      fill="currentColor"
    />,
  },
  'caret-down': {
    group: 'Arrows',
    content: <path
      d="M12 16.5L6.804 7.5 17.196 7.5 12 16.5Z"
      fill="currentColor"
    />,
  },
  'plus': {
    group: 'Actions',
    content: <path
      d="M13 11V2L11 2V11H2V13H11V22H13V13H22V11H13Z"
      fill="currentColor"
    />,
  },
  'plus-thin': {
    group: 'Actions',
    content: <path
      d="M12 2.25C12.414 2.25 12.75 2.586 12.75 3V11.25H21C21.414 11.25 21.75 11.586 21.75 12 21.75 12.414 21.414 12.75 21 12.75H12.75V21C12.75 21.414 12.414 21.75 12 21.75 11.586 21.75 11.25 21.414 11.25 21V12.75H3C2.586 12.75 2.25 12.414 2.25 12 2.25 11.586 2.586 11.25 3 11.25H11.25V3C11.25 2.586 11.586 2.25 12 2.25Z"
      fill="currentColor"
    />,
  },
  'minus': {
    group: 'Actions',
    content: <rect
      x="2"
      y="11"
      width="20"
      height="2"
      fill="currentColor"
    />,
  },
  'close': {
    group: 'Actions',
    content: <>
      <path
        d="M5.105 17.304L17.303 5.106 18.895 6.696 6.697 18.894 5.105 17.304Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
      />
      <path
        d="M17.303 18.894L5.105 6.696 6.697 5.106 18.895 17.304 17.303 18.894Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
      />
    </>,
  },
  'close-filled': {
    group: 'Actions',
    content: <path
      d="M12 24C18.627 24 24 18.627 24 12 24 5.373 18.627 0 12 0 5.373 0 0 5.373 0 12 0 18.627 5.373 24 12 24ZM6.242 6.242C6.744 5.739 7.558 5.739 8.061 6.242L12 10.181 15.939 6.242C16.442 5.739 17.256 5.739 17.758 6.242 18.261 6.744 18.261 7.558 17.758 8.061L13.819 12 17.758 15.939C18.261 16.442 18.261 17.256 17.758 17.758 17.256 18.261 16.442 18.261 15.939 17.758L12 13.819 8.061 17.758C7.558 18.261 6.744 18.261 6.242 17.758 5.739 17.256 5.739 16.442 6.242 15.939L10.181 12 6.242 8.061C5.739 7.558 5.739 6.744 6.242 6.242Z"
      fillRule="evenodd"
      clipRule="evenodd"
      fill="currentColor"
    />,
  },
  'check': {
    group: 'Actions',
    content: <path
      d="M22.414 6.46L8.5 20.37 1.586 13.46 4.414 10.63 8.5 14.72 19.586 3.63 22.414 6.46Z"
      fill="currentColor"
    />,
  },
  'check-thin': {
    group: 'Actions',
    content: <path
      d="M19.776 5.246C20.054 4.939 20.529 4.917 20.836 5.195C21.143 5.473 21.165 5.947 20.887 6.254L9.554 18.753C9.417 18.904 9.225 18.993 9.022 18.999C8.819 19.007 8.622 18.93 8.476 18.789L3.144 13.622C2.846 13.333 2.838 12.859 3.126 12.561C3.414 12.264 3.889 12.257 4.187 12.544L8.963 17.172L19.776 5.246Z"
      fill="currentColor"
    />,
  },
  'copy': {
    group: 'Actions',
    content: <>
      <path
        d="M14 10V23H1V10H14ZM3 12V21H12V12H3Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
      />
      <path
        d="M23 1V14H16V12H21V3H12V8H10V1H23Z"
        fill="currentColor"
      />
    </>,
  },
  'copy-small': {
    group: 'Actions',
    content: <>
      <path
        d="M15 9V22H2V9H15ZM4 11V20H13V11H4Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
      />
      <path
        d="M22 2V15H17V13H20V4H11V7H9V2H22Z"
        fill="currentColor"
      />
    </>,
  },
  'copy-bold': {
    group: 'Actions',
    content: <>
      <path
        d="M9 7H13V5H19V11H17V15H23V1H9V7Z"
        fill="currentColor"
      />
      <rect
        x="3"
        y="11"
        width="10"
        height="10"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
      />
    </>,
  },
  'copy-outline': {
    group: 'Actions',
    content: <path
      d="M17.1 1.249C18.924 1.249 20.397 1.609 21.395 2.606C22.391 3.603 22.751 5.076 22.751 6.899V11.099C22.751 12.923 22.391 14.396 21.395 15.393C20.397 16.39 18.924 16.749 17.1 16.749H16.751V17.099C16.751 18.923 16.391 20.396 15.395 21.393C14.397 22.39 12.924 22.749 11.1 22.749H6.901C5.077 22.749 3.605 22.39 2.607 21.393C1.611 20.396 1.251 18.923 1.251 17.099V12.899C1.251 11.076 1.611 9.603 2.607 8.606C3.605 7.609 5.077 7.249 6.901 7.249H7.251V6.899C7.251 5.076 7.611 3.603 8.607 2.606C9.605 1.609 11.077 1.249 12.901 1.249H17.1ZM6.901 8.749C5.224 8.749 4.248 9.09 3.669 9.668C3.092 10.246 2.751 11.224 2.751 12.899V17.099C2.751 18.775 3.092 19.754 3.669 20.332C4.248 20.91 5.226 21.249 6.901 21.249H11.1C12.777 21.249 13.755 20.91 14.334 20.332C14.912 19.754 15.251 18.775 15.251 17.099V12.899C15.251 11.224 14.912 10.246 14.334 9.668C13.755 9.09 12.777 8.749 11.1 8.749H6.901ZM12.901 2.749C11.224 2.749 10.248 3.09 9.669 3.668C9.092 4.246 8.751 5.224 8.751 6.899V7.249H11.1C12.924 7.249 14.397 7.609 15.395 8.606C16.391 9.603 16.751 11.076 16.751 12.899V15.249H17.1C18.777 15.249 19.755 14.91 20.334 14.332C20.912 13.754 21.251 12.775 21.251 11.099V6.899C21.251 5.224 20.912 4.246 20.334 3.668C19.755 3.09 18.777 2.749 17.1 2.749H12.901Z"
      fillRule="evenodd"
      clipRule="evenodd"
      fill="currentColor"
    />,
  },
  'upload': {
    group: 'Actions',
    content: <>
      <path
        d="M20.333 14.666C20.885 14.666 21.334 15.115 21.334 15.666V17.666C21.333 19.692 19.692 21.334 17.667 21.334H6.334C4.308 21.334 2.667 19.692 2.667 17.666V15.666C2.667 15.115 3.114 14.666 3.667 14.666 4.219 14.666 4.666 15.115 4.666 15.666V17.666C4.667 18.588 5.413 19.334 6.334 19.334H17.667C18.588 19.333 19.333 18.588 19.333 17.666V15.666C19.333 15.115 19.781 14.666 20.333 14.666Z"
        fill="currentColor"
      />
      <path
        d="M12.035 2.668C12.043 2.668 12.05 2.668 12.058 2.67 12.114 2.673 12.168 2.68 12.22 2.692 12.226 2.692 12.232 2.694 12.238 2.695 12.29 2.708 12.341 2.725 12.389 2.745 12.4 2.75 12.41 2.755 12.421 2.761 12.461 2.779 12.5 2.8 12.538 2.825 12.598 2.863 12.655 2.908 12.708 2.959L17.374 7.627C17.764 8.017 17.764 8.651 17.374 9.041 16.984 9.43 16.35 9.43 15.96 9.041L12.999 6.079V13.666C12.999 14.219 12.552 14.666 12 14.666 11.448 14.666 11 14.219 11 13.666V6.079L8.04 9.041C7.65 9.43 7.017 9.43 6.627 9.041 6.236 8.651 6.236 8.017 6.627 7.627L11.293 2.959C11.36 2.892 11.436 2.834 11.52 2.788 11.525 2.786 11.53 2.784 11.535 2.781 11.616 2.738 11.705 2.706 11.798 2.687L11.869 2.675C11.871 2.675 11.874 2.675 11.877 2.673 11.917 2.668 11.958 2.666 12 2.666 12.012 2.666 12.023 2.668 12.035 2.668Z"
        fill="currentColor"
      />
    </>,
  },
  'camera': {
    group: 'Actions',
    content: <path
      d="M6.384 2.662C6.674 2.081 7.267 1.714 7.917 1.714H16.083C16.733 1.714 17.326 2.081 17.616 2.662L18.857 5.143H22.286C23.232 5.143 24 5.911 24 6.857V18.857C24 19.803 23.232 20.571 22.286 20.571H1.714C0.768 20.571 0 19.803 0 18.857V6.857C0 5.911 0.768 5.143 1.714 5.143H5.143L6.384 2.662ZM17.143 12C17.143 14.841 14.841 17.143 12 17.143 9.159 17.143 6.857 14.841 6.857 12 6.857 9.159 9.159 6.857 12 6.857 14.841 6.857 17.143 9.159 17.143 12Z"
      fillRule="evenodd"
      clipRule="evenodd"
      fill="currentColor"
    />,
  },
  'link': {
    group: 'Actions',
    content: <>
      <path
        d="M10.079 7.188H8.547C5.889 7.188 3.734 9.342 3.734 12L3.74 12.247C3.869 14.79 5.972 16.812 8.547 16.812H10.079V18.812H8.547C4.902 18.812 1.926 15.95 1.743 12.351L1.734 12C1.734 8.238 4.784 5.188 8.547 5.188H10.079V7.188Z"
        fill="currentColor"
      />
      <path
        d="M15.453 5.188C19.215 5.188 22.266 8.238 22.266 12L22.257 12.351C22.074 15.95 19.097 18.812 15.453 18.812H13.921V16.812H15.453C18.028 16.812 20.131 14.79 20.26 12.247L20.266 12C20.266 9.342 18.11 7.188 15.453 7.188H13.921V5.188H15.453Z"
        fill="currentColor"
      />
      <path
        d="M16.972 13H7.027V11H16.972V13Z"
        fill="currentColor"
      />
    </>,
  },
  'menu': {
    group: 'Actions',
    content: <>
      <path
        d="M21 6.869H3V4.5H21V6.869Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
      />
      <path
        d="M21 13.184H3V10.816H21V13.184Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
      />
      <path
        d="M21 19.5H3V17.131H21V19.5Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
      />
    </>,
  },
  'file': {
    group: 'Content',
    content: <>
      <path
        d="M3.75 1.5V22.5H20.25V5.501L16.125 1.5H3.75ZM6 3.75V20.25H18V6.816L15 6.75V3.75H6Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
      />
      <path
        d="M7.5 13.151V10.782H16.5V13.151H7.5Z"
        fill="currentColor"
      />
      <path
        d="M7.5 17.289V14.92H16.5V17.289H7.5Z"
        fill="currentColor"
      />
    </>,
  },
  'align-left': {
    group: 'Content',
    content: <>
      <rect x="2.25" y="3.75" width="19.5" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="2.25" y="8.75" width="10.97" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="2.25" y="13.75" width="19.5" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="2.25" y="18.75" width="10.97" height="1.5" rx="0.75" fill="currentColor" />
    </>,
  },
  'align-center': {
    group: 'Content',
    content: <>
      <rect x="2.25" y="3.75" width="19.5" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="6.515" y="8.75" width="10.97" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="2.25" y="13.75" width="19.5" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="6.515" y="18.75" width="10.97" height="1.5" rx="0.75" fill="currentColor" />
    </>,
  },
  'align-right': {
    group: 'Content',
    content: <>
      <rect x="2.25" y="3.75" width="19.5" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="10.78" y="8.75" width="10.97" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="2.25" y="13.75" width="19.5" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="10.78" y="18.75" width="10.97" height="1.5" rx="0.75" fill="currentColor" />
    </>,
  },
  'clock': {
    group: 'Content',
    content: <path
      d="M12 22.5C17.799 22.5 22.5 17.799 22.5 12 22.5 6.201 17.799 1.5 12 1.5 6.201 1.5 1.5 6.201 1.5 12 1.5 17.799 6.201 22.5 12 22.5ZM12.984 6.75C12.984 6.207 12.543 5.766 12 5.766 11.457 5.766 11.016 6.207 11.016 6.75V13.313C11.016 13.855 11.457 14.296 12 14.296H17.25C17.793 14.296 18.234 13.855 18.234 13.313 18.234 12.77 17.793 12.329 17.25 12.329H12.984V6.75Z"
      fillRule="evenodd"
      clipRule="evenodd"
      fill="currentColor"
    />,
  },
  'info': {
    group: 'Content',
    content: <>
      <path
        d="M12.002 1.249C17.915 1.249 22.75 6.085 22.751 12C22.75 17.915 17.915 22.749 12.002 22.749C6.087 22.749 1.251 17.915 1.251 12C1.251 6.085 6.087 1.249 12.002 1.249ZM12.002 2.749C6.916 2.749 2.751 6.915 2.751 12C2.751 17.085 6.916 21.249 12.002 21.249C17.087 21.249 21.25 17.085 21.251 12C21.25 6.915 17.087 2.749 12.002 2.749Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
      />
      <path
        d="M12 7.249C12.414 7.249 12.75 7.585 12.75 7.999V12.999C12.75 13.413 12.414 13.749 12 13.749C11.586 13.749 11.25 13.413 11.25 12.999V7.999C11.25 7.585 11.586 7.249 12 7.249Z"
        fill="currentColor"
      />
      <path
        d="M12.002 15C12.554 15 13.002 15.449 13.002 16.001C13.002 16.552 12.554 17.001 12.002 17.001H11.993C11.44 17.001 10.992 16.552 10.992 16.001C10.992 15.449 11.44 15 11.993 15H12.002Z"
        fill="currentColor"
      />
    </>,
  },
  'star': {
    group: 'Content',
    content: <path
      d="M10.884 4.413C11.252 3.386 12.748 3.386 13.116 4.413L14.509 8.297C14.671 8.75 15.107 9.057 15.601 9.066L19.84 9.15C20.96 9.172 21.423 10.553 20.53 11.209L17.151 13.694C16.757 13.983 16.591 14.48 16.734 14.939L17.962 18.875C18.286 19.915 17.075 20.768 16.156 20.147L12.675 17.798C12.269 17.525 11.731 17.525 11.325 17.798L7.844 20.147C6.925 20.768 5.714 19.915 6.038 18.875L7.266 14.939C7.409 14.48 7.243 13.983 6.849 13.694L3.47 11.209C2.577 10.553 3.04 9.172 4.16 9.15L8.399 9.066C8.893 9.057 9.329 8.75 9.491 8.297L10.884 4.413Z"
      fill="currentColor"
    />,
  },
  'star-outline': {
    group: 'Content',
    content: <path
      d="M11.354 4.579C11.564 3.995 12.436 3.995 12.646 4.579L14.038 8.463C14.273 9.118 14.897 9.551 15.591 9.565L19.83 9.648C20.506 9.661 20.715 10.45 20.234 10.804L16.854 13.288C16.293 13.701 16.049 14.418 16.257 15.085L17.484 19.022C17.652 19.561 17.007 20.116 16.436 19.731L12.955 17.382C12.38 16.994 11.62 16.994 11.045 17.382L7.564 19.731C6.993 20.116 6.348 19.561 6.516 19.022L7.743 15.085C7.951 14.418 7.707 13.701 7.146 13.288L3.766 10.804C3.285 10.45 3.494 9.661 4.17 9.648L8.409 9.565C9.103 9.551 9.727 9.118 9.962 8.463L11.354 4.579Z"
      fill="none"
      stroke="currentColor"
    />,
  },
  'spinner': {
    group: 'Content',
    content: (id) => <>
      <path
        d="M12 18.445C8.441 18.445 5.556 15.558 5.556 12 5.556 8.441 8.441 5.556 12 5.556"
        fill="none"
        stroke={`url(#${id}-trail)`}
      />
      <path
        d="M12 18.445C15.559 18.445 18.444 15.558 18.444 12 18.444 8.441 15.559 5.556 12 5.556"
        fill="none"
        stroke={`url(#${id}-head)`}
      />
      <defs>
        <linearGradient id={`${id}-trail`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity="0.5" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id={`${id}-head`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity="0.5" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.95" />
        </linearGradient>
      </defs>
    </>,
  },
  'circle': {
    group: 'Shapes',
    tone: 'var(--atoms-icon-shapes-circle-color)',
    content: <path
      d="M21.42 11.995C21.42 17.2 17.201 21.42 11.995 21.42 6.79 21.42 2.57 17.2 2.57 11.995 2.57 6.79 6.79 2.57 11.995 2.57 17.201 2.57 21.42 6.79 21.42 11.995Z"
      fill="currentColor"
    />,
  },
  'rectangle': {
    group: 'Shapes',
    tone: 'var(--atoms-icon-shapes-rectangle-color)',
    content: <path
      d="M1.6 5.7C1.6 4.872 2.271 4.2 3.1 4.2H20.9C21.728 4.2 22.4 4.872 22.4 5.7V18.3C22.4 19.128 21.728 19.8 20.9 19.8H3.1C2.271 19.8 1.6 19.128 1.6 18.3V5.7Z"
      fill="currentColor"
    />,
  },
  'triangle': {
    group: 'Shapes',
    tone: 'var(--atoms-icon-shapes-triangle-color)',
    content: <path
      d="M21.888 13.277C22.85 12.693 22.85 11.296 21.888 10.712L7.428 1.933C6.429 1.326 5.15 2.046 5.15 3.215L5.15 20.774C5.15 21.943 6.429 22.663 7.428 22.056L21.888 13.277Z"
      fill="currentColor"
    />,
  },
  'bar': {
    group: 'Shapes',
    tone: 'var(--atoms-icon-shapes-bar-color)',
    content: <path
      d="M5.5 2.5C5.5 1.672 6.172 1 7 1H17C17.828 1 18.5 1.672 18.5 2.5V21.5C18.5 22.328 17.828 23 17 23H7C6.172 23 5.5 22.328 5.5 21.5V2.5Z"
      fill="currentColor"
    />,
  },
  'pentagon': {
    group: 'Shapes',
    tone: 'var(--atoms-icon-shapes-pentagon-color)',
    content: <path
      d="M11.09 1.696C11.627 1.285 12.373 1.285 12.911 1.696L20.919 7.813C21.418 8.195 21.627 8.847 21.441 9.448L18.353 19.443C18.158 20.071 17.577 20.5 16.919 20.5H7.081C6.423 20.5 5.842 20.071 5.648 19.443L2.559 9.448C2.373 8.847 2.582 8.195 3.082 7.813L11.09 1.696Z"
      fill="currentColor"
    />,
  },
  'square': {
    group: 'Shapes',
    tone: 'var(--atoms-icon-shapes-square-color)',
    content: <rect
      x="2.9"
      y="2.9"
      width="18.2"
      height="18.2"
      rx="1.5"
      fill="currentColor"
    />,
  },
  'heart': {
    group: 'Shapes',
    tone: 'var(--atoms-icon-shapes-heart-color)',
    content: <path
      d="M21.75 9.531C21.75 6.479 19.462 4 16.648 4 14.663 4 12.951 5.232 12.11 7.031 12.072 7.111 11.954 7.112 11.916 7.031 11.073 5.232 9.337 4 7.352 4 4.538 4 2.25 6.479 2.25 9.531 2.25 10.175 2.352 10.79 2.539 11.366 2.752 12.021 3.077 12.618 3.484 13.134 3.658 13.354 3.849 13.561 4.056 13.746 4.999 14.761 8.972 18.975 10.923 21.044 11.515 21.672 12.512 21.671 13.103 21.043 15.111 18.913 19.277 14.49 20.26 13.433 20.782 12.863 21.192 12.173 21.451 11.405 21.645 10.818 21.75 10.185 21.75 9.531Z"
      fill="currentColor"
    />,
  },
  'linkedin': {
    group: 'Social',
    content: <path
      d="M20.571 0C22.465 0 24 1.535 24 3.429V20.571C24 22.466 22.465 24 20.571 24H3.429C1.535 24 0 22.466 0 20.571V3.429C0 1.535 1.535 0 3.429 0H20.571ZM3.524 9V20.469H7.047V9H3.524ZM16.155 8.666C14.427 8.666 13.23 9.6 12.765 10.534H12.698V9H9.308V20.4H12.897V14.734C12.897 13.269 13.164 11.803 15.025 11.803 16.887 11.803 16.887 13.534 16.887 14.863V20.469H20.41V14.134C20.409 11.066 19.745 8.666 16.155 8.666ZM5.319 3.334C4.189 3.334 3.258 4.2 3.258 5.331 3.258 6.463 4.189 7.397 5.319 7.397 6.449 7.397 7.379 6.531 7.379 5.4 7.379 4.269 6.449 3.334 5.319 3.334Z"
      fill="currentColor"
    />,
  },
  'twitter': {
    group: 'Social',
    content: <path
      d="M20.571 0C22.465 0 24 1.534 24 3.429V20.571C24 22.466 22.465 24 20.571 24H3.429C1.535 24 0 22.466 0 20.571V3.429C0 1.534 1.535 0 3.429 0H20.571ZM10.469 12.531L5.972 17.7H7.898L11.369 13.714 14.403 17.7H18.275L13.329 11.126 17.534 6.3H15.609L12.437 9.943 9.695 6.3H5.724L10.469 12.531ZM9.116 7.397L16 16.543H14.933L7.971 7.397H9.116Z"
      fill="currentColor"
    />,
  },
  'facebook': {
    group: 'Social',
    content: <path
      d="M20.571 0C22.465 0 24 1.534 24 3.429V20.571C24 22.466 22.465 24 20.571 24H13.875V15.566H16.671L17.203 12.069H13.875V9.806C13.875 8.854 14.339 7.92 15.83 7.92H17.343V4.954C17.343 4.954 15.969 4.714 14.658 4.714 11.916 4.714 10.125 6.386 10.125 9.411V12.069H7.078V15.566H10.125V24H3.429C1.535 24 0 22.466 0 20.571V3.429C0 1.534 1.535 0 3.429 0H20.571Z"
      fill="currentColor"
    />,
  },
  'instagram': {
    group: 'Social',
    content: <>
      <path
        d="M3.429 0C1.535 0 0 1.534 0 3.429V20.571C0 22.466 1.535 24 3.429 24H20.571C22.465 24 24 22.466 24 20.571V3.429C24 1.534 22.465 0 20.571 0H3.429ZM7.364 16.637C8.585 17.854 10.241 18.54 11.968 18.54 13.695 18.54 15.351 17.854 16.573 16.637 17.793 15.411 18.48 13.757 18.48 12.034 18.48 10.303 17.793 8.649 16.573 7.423 15.351 6.206 13.695 5.52 11.968 5.52 10.241 5.52 8.585 6.206 7.364 7.423 6.143 8.649 5.457 10.303 5.457 12.034 5.457 13.757 6.143 15.411 7.364 16.637ZM17.493 6.506C17.755 6.771 18.11 6.917 18.48 6.917 18.85 6.917 19.205 6.771 19.467 6.506 19.728 6.24 19.875 5.889 19.875 5.52 19.875 5.151 19.728 4.791 19.467 4.534 19.205 4.269 18.85 4.123 18.48 4.123 18.11 4.123 17.755 4.269 17.493 4.534 17.231 4.791 17.085 5.151 17.085 5.52 17.085 5.889 17.231 6.24 17.493 6.506Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
      />
      <path
        d="M14.6 14.666C13.902 15.36 12.956 15.754 11.968 15.754 10.982 15.754 10.035 15.36 9.337 14.666 8.639 13.963 8.247 13.02 8.247 12.034 8.247 11.04 8.639 10.097 9.337 9.403 10.035 8.7 10.982 8.306 11.968 8.306 12.956 8.306 13.902 8.7 14.6 9.403 15.297 10.097 15.69 11.04 15.69 12.034 15.69 13.02 15.297 13.963 14.6 14.666Z"
        fill="currentColor"
      />
    </>,
  },
}

export const iconNames = Object.keys(icons) as IconName[]

export const iconGroups = iconNames.reduce((groups, name) => {
  const group = icons[name].group
  const members = groups[group] as IconName[] | undefined
  groups[group] = [...(members ?? []), name]
  return groups
}, {} as Record<IconGroup, IconName[]>)

const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(
  { name, size = 'medium', color, className, style, ...rest },
  ref
) {
  const { content, tone } = icons[name]
  const gradientId = useId()
  const paint = color ?? tone

  return <svg
    ref={ref}
    className={clsx(
      styles.icon,
      styles[`icon_size_${size}`],
      name === 'spinner' && styles.icon_spinning,
      className
    )}
    viewBox="0 0 24 24"
    style={paint ? { ...style, '--icon-color': paint } as CSSProperties : style}
    aria-hidden="true"
    focusable="false"
    {...rest}
  >
    {typeof content === 'function' ? content(gradientId) : content}
  </svg>
})

export default Icon
