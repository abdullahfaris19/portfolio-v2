
import { forwardRef } from 'react'

const MenuToggle = forwardRef(function MenuToggle(
  { isOpen, onClick },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      aria-expanded={isOpen}
      aria-controls="mobile-navigation"
      className={`menu-toggle ${isOpen ? 'is-open' : ''}`}
    >

      <span aria-hidden="true" />

      <span aria-hidden="true" />

    </button>
  )
})

export default MenuToggle
