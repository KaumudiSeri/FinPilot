"use client"

import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"

import { cn } from "@/lib/utils"

function Progress({
  className,
  value,
  extraStyles, // This will now be applied to the indicator
  ...props
}) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        "bg-gray-200 relative h-2 w-full overflow-hidden rounded-full", // Set light grey background for unfilled portion
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "h-full flex-1 transition-all absolute", // Keep the indicator absolute
          extraStyles // Apply extraStyles here for dynamic colors
        )}
        style={{ width: `${value}%`, transition: 'width 0.2s ease-in-out' }} // Set width based on value
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress }
