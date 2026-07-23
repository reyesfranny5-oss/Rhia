"use client"

import { Toaster as Sonner } from "sonner"
import React from "react"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "group toast group-[.toaster]:bg-tape group-[.toaster]:text-ink group-[.toaster]:border-border group-[.toaster]:shadow-lg font-sans text-[12.5px] font-semibold px-[20px] py-[12px] rounded-[8px] flex justify-center text-center",
          description: "group-[.toast]:text-ink/80",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      position="bottom-center"
      duration={2600}
      {...props}
    />
  )
}

export { Toaster }
