"use client"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export function ThemeToggle() {
  const { setTheme, theme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="rounded-full relative overflow-hidden group transition-all duration-300 ease-in-out hover:rotate-12 hover:translate-x-1 hover:scale-110 hover:shadow-lg"
        >
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all duration-500 ease-in-out dark:-rotate-90 dark:scale-0 group-hover:rotate-180 group-hover:scale-110" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all duration-500 ease-in-out dark:rotate-0 dark:scale-100 group-hover:-rotate-90 group-hover:scale-110" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className={`transition-all duration-300 ease-in-out ${
          isOpen
            ? "animate-in slide-in-from-top-2 rotate-0 opacity-100"
            : "animate-out slide-out-to-top-2 -rotate-90 opacity-0"
        }`}
        style={{
          transformOrigin: "top right",
        }}
      >
        <DropdownMenuItem
          onClick={() => setTheme("light")}
          className="cursor-pointer transition-all duration-200 hover:bg-yellow-50 hover:text-yellow-800 dark:hover:bg-yellow-900 dark:hover:text-yellow-200"
        >
          <Sun className="mr-2 h-4 w-4 transition-transform duration-200 hover:rotate-180" />
          Light
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setTheme("dark")}
          className="cursor-pointer transition-all duration-200 hover:bg-blue-50 hover:text-blue-800 dark:hover:bg-blue-900 dark:hover:text-blue-200"
        >
          <Moon className="mr-2 h-4 w-4 transition-transform duration-200 hover:-rotate-90" />
          Dark
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
