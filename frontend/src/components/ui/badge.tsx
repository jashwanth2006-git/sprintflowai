import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary/20 text-indigo-300 border-indigo-500/30 [a]:hover:bg-primary/30",
        secondary:
          "bg-slate-800 text-slate-300 border-white/10 [a]:hover:bg-slate-700",
        destructive:
          "bg-rose-500/10 text-rose-400 border-rose-500/30 [a]:hover:bg-rose-500/20",
        outline:
          "border-white/10 text-slate-300 [a]:hover:bg-white/[0.04]",
        ghost:
          "hover:bg-white/[0.06] text-slate-300",
        link: "text-primary underline-offset-4 hover:underline",
        cyan: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30 [a]:hover:bg-cyan-500/20",
        emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 [a]:hover:bg-emerald-500/20",
        success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 [a]:hover:bg-emerald-500/20",
        purple: "bg-purple-500/10 text-purple-400 border-purple-500/30 [a]:hover:bg-purple-500/20",
        indigo: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30 [a]:hover:bg-indigo-500/20",
        amber: "bg-amber-500/10 text-amber-400 border-amber-500/30 [a]:hover:bg-amber-500/20",
        warning: "bg-amber-500/10 text-amber-400 border-amber-500/30 [a]:hover:bg-amber-500/20",
        gradient: "bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white border-indigo-400/40 shadow-sm",
      },
      size: {
        default: "h-5 text-xs px-2.5 py-0.5",
        sm: "h-4 text-[10px] px-2 py-0",
        lg: "h-6 text-xs px-3 py-1",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  size = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant, size }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
      size,
    },
  })
}

export { Badge, badgeVariants }
