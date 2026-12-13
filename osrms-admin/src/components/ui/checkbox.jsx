import * as React from "react"
import { cn } from "cn"
import { Checkbox as CheckboxPrimitive } from "radix-ui"
import { CheckIcon } from "lucide-react"

function Checkbox({
  className,
  ...props
}) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-green-600 bg-white shadow-sm shadow-green-500/30 transition-colors outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-green-600 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-green-600 focus-visible:ring-3 focus-visible:ring-green-500/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-green-600 dark:bg-white dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-green-600 data-checked:bg-white data-checked:text-black group-has-[:focus-visible]/field-label:data-checked:border-green-600 dark:data-checked:bg-white",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
      >
        <CheckIcon
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
