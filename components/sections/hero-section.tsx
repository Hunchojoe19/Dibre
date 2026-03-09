"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Trophy, ArrowRight, Sparkles, Zap } from "lucide-react"
import { FootballCarousel } from "@/components/football-carousel"

export function HeroSection() {
  return (
    <section className="relative w-full py-12 md:py-24 lg:py-32 bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 dark:from-green-950/20 dark:via-blue-950/20 dark:to-purple-950/20 overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400/10 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-green-400/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        ></div>
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-400/5 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        ></div>
      </div>

      <div className="container px-4 md:px-6 relative z-10">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 items-center">
          <div className="space-y-6 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-700 dark:text-blue-300 text-sm font-medium animate-bounce-subtle">
              <Sparkles className="h-4 w-4" />
              New Features Available
            </div>

            <h1
              className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl bg-gradient-to-r from-gray-900 via-blue-800 to-green-800 dark:from-white dark:via-blue-200 dark:to-green-200 bg-clip-text text-transparent animate-fade-in-up"
              style={{ animationDelay: "0.2s" }}
            >
              Organize Football Tournaments with{" "}
              <span className="relative">
                Ease
                <div className="absolute -bottom-2 left-0 right-0 h-3 bg-gradient-to-r from-blue-400/30 to-green-400/30 -skew-x-12 animate-slide-in-right"></div>
              </span>
            </h1>

            <p
              className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed animate-fade-in-up"
              style={{ animationDelay: "0.4s" }}
            >
              Create and manage tournaments, schedule matches, track results, and keep everyone updated in one place.
              The ultimate platform for football organizers.
            </p>

            <div
              className="flex flex-col gap-4 min-[400px]:flex-row animate-fade-in-up"
              style={{ animationDelay: "0.6s" }}
            >
              <Link href="/tournaments/create">
                <Button
                  size="lg"
                  className="group bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 transition-all duration-300 hover:scale-105 hover:shadow-xl"
                >
                  <Trophy className="mr-2 h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
                  Create Tournament
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/tournaments">
                <Button
                  size="lg"
                  variant="outline"
                  className="group transition-all duration-300 hover:scale-105 hover:shadow-lg hover:border-blue-500 bg-transparent"
                >
                  <Zap className="mr-2 h-4 w-4 transition-transform duration-300 group-hover:rotate-180" />
                  Explore Tournaments
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative h-[400px] w-full animate-fade-in-left" style={{ animationDelay: "0.8s" }}>
            <FootballCarousel />
          </div>
        </div>
      </div>
    </section>
  )
}
