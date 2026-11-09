import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all duration-200 outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-primary text-white hover:bg-primary/90 shadow-md shadow-indigo-600/20",
        gradient:
          "bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white hover:opacity-95 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 border-indigo-400/20",
        cyan:
          "bg-cyan-500 text-slate-950 font-semibold hover:bg-cyan-400 shadow-md shadow-cyan-500/20",
        emerald:
          "bg-emerald-600 text-white hover:bg-emerald-500 shadow-md shadow-emerald-600/20",
        glass:
          "glass-panel text-slate-200 hover:text-white hover:bg-white/[0.08] border-white/10 hover:border-white/20 shadow-sm",
        outline:
          "border-white/15 bg-transparent text-slate-200 hover:bg-white/[0.05] hover:text-white",
        secondary:
          "bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white border-white/5",
        ghost:
          "hover:bg-white/[0.06] text-slate-300 hover:text-white",
        destructive:
          "bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25 focus-visible:ring-rose-500/40",
        link: "text-indigo-400 underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        default: "h-9 gap-2 px-4 py-2 text-sm",
        xs: "h-7 gap-1.5 rounded-lg px-2.5 text-xs",
        sm: "h-8 gap-1.5 rounded-lg px-3 text-xs",
        lg: "h-11 gap-2.5 rounded-xl px-6 text-base font-semibold",
        xl: "h-13 gap-3 rounded-2xl px-8 text-lg font-semibold",
        icon: "size-9 rounded-xl p-0",
        "icon-xs": "size-7 rounded-lg p-0 [&_svg]:size-3.5",
        "icon-sm": "size-8 rounded-lg p-0 [&_svg]:size-4",
        "icon-lg": "size-11 rounded-xl p-0 [&_svg]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

interface ButtonProps
  extends ButtonPrimitive.Props,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

function Button({
  className,
  variant = "default",
  size = "default",
  isLoading = false,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-current" />
          <span>{children}</span>
        </>
      ) : (
        children
      )}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
export type { ButtonProps }
