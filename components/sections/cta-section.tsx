"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Sparkles } from "lucide-react"

export function CTASection() {
  return (
    <section className="relative w-full py-12 md:py-24 lg:py-32 bg-gradient-to-br from-gray-900 via-blue-900 to-green-900 text-white overflow-hidden">
      {/* Floating elements */}
      <div className="absolute inset-0">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white/20 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
            }}
          />
        ))}
      </div>

      <div className="container px-4 md:px-6 relative z-10">
        <div className="flex flex-col items-center justify-center space-y-4 text-center animate-fade-in-up">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Ready to Get Started?</h2>
            <p className="text-blue-100 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed max-w-3xl">
              Join thousands of organizers who trust our platform for their football events.
            </p>
          </div>
          <div
            className="flex flex-col gap-4 min-[400px]:flex-row animate-fade-in-up"
            style={{ animationDelay: "0.3s" }}
          >
            <Link href="/signup">
              <Button
                size="lg"
                className="group bg-white text-gray-900 hover:bg-gray-100 transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                <Sparkles className="mr-2 h-5 w-5 transition-transform duration-300 group-hover:rotate-180" />
                Sign Up Now
                <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
