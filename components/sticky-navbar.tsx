"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Trophy, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"

export function StickyNavbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const navItems = [
    { title: "Tournaments", href: "/tournaments" },
    { title: "Matches", href: "/matches" },
    { title: "Teams", href: "/teams" },
    { title: "Dashboard", href: "/dashboard" },
  ]

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out ${
        isScrolled
          ? "bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-white/20 dark:border-gray-800/50 shadow-lg shadow-black/5"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex h-16 items-center justify-between">
          {/* Logo with animation */}
          <Link
            href="/"
            className={`flex items-center gap-2 font-bold text-xl transition-all duration-300 hover:scale-105 ${
              isScrolled ? "text-gray-900 dark:text-white" : "text-white"
            }`}
          >
            <Trophy
              className={`h-6 w-6 transition-all duration-300 hover:rotate-12 ${
                isScrolled ? "text-blue-600" : "text-blue-400"
              }`}
            />
            <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              FootballOrg
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex gap-8">
            {navItems.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                // className={`relative text-sm font-medium transition-all duration-300 hover:scale-105 group text-gray-900 ${
                //   isScrolled
                //     ? "text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
                //     : "text-white/90 hover:text-gray-400"
                // }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {item.title}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-300 group-hover:w-full"></span>
              </Link>
            ))}
          </nav>

          {/* Right side actions */}
          <div className="flex gap-4 items-center">
            {/* <ThemeToggle /> */}

            {/* Auth buttons */}
            <div className="hidden md:flex gap-2">
              <Link href="/login">
                <Button
                  variant="outline"
                  className={`transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                    isScrolled
                      ? "border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-400"
                      : "border-white/30 text-white hover:bg-white/10 hover:border-white"
                  }`}
                >
                  Log In
                </Button>
              </Link>
              <Link href="/signup">
                <Button className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 transition-all duration-300 hover:scale-105 hover:shadow-lg">
                  Sign Up
                </Button>
              </Link>
            </div>

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className={`md:hidden transition-all duration-300 hover:scale-110 cursor-pointer ${
                isScrolled ? "text-gray-900 dark:text-white" : "text-gray-500"
              }`}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div
          className={`md:hidden transition-all duration-500 ease-in-out overflow-hidden ${
            isMobileMenuOpen ? "max-h-96" : "max-h-0 opacity-0"
          }`}
        >
          <div
            className={`py-4 space-y-4 ${
              isScrolled
                ? "bg-white/90 dark:bg-black/90 backdrop-blur-xl rounded-lg mt-2 border border-white/20 dark:border-gray-800/50"
                : "bg-black/20 backdrop-blur-md rounded-lg mt-2"
            }`}
          >
            {navItems.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                // className={`block px-4 py-2 text-sm font-medium transition-all duration-300 hover:translate-x-2 ${
                //   isScrolled
                //     ? "text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
                //     : "text-white/90 hover:text-white"
                // }`}
                style={{ animationDelay: `${index * 0.1}s` }}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.title}
              </Link>
            ))}
            <div className="flex gap-2 px-4 pt-2">
              <Link href="/login" className="flex-1">
                <Button variant="outline" className="w-full bg-white text-gray-600">
                  Log In
                </Button>
              </Link>
              <Link href="/signup" className="flex-1">
                <Button className="w-full bg-gradient-to-r from-blue-600 to-green-600">Sign Up</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
