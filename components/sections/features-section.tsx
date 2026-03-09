"use client"

import { CalendarDays, Trophy, Users, Target } from "lucide-react"

export function FeaturesSection() {
  const features = [
    {
      icon: Trophy,
      title: "Tournament Management",
      description:
        "Create leagues, cups, or custom tournament formats with flexible scheduling options and real-time updates.",
      gradient: "from-yellow-400 to-orange-500",
      delay: "0s",
    },
    {
      icon: CalendarDays,
      title: "Match Scheduling",
      description:
        "Schedule matches, assign referees, and manage venues all in one place with automated notifications.",
      gradient: "from-blue-400 to-purple-500",
      delay: "0.2s",
    },
    {
      icon: Users,
      title: "Team Registration",
      description: "Register teams, manage player rosters, and track participation with comprehensive statistics.",
      gradient: "from-green-400 to-teal-500",
      delay: "0.4s",
    },
  ]

  return (
    <section className="w-full py-12 md:py-24 lg:py-32 bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-blue-950/30 dark:via-gray-900 dark:to-green-950/30">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center animate-fade-in-up">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-100 to-green-100 dark:from-blue-900/30 dark:to-green-900/30 rounded-full text-blue-700 dark:text-blue-300 text-sm font-medium">
              <Target className="h-4 w-4" />
              Powerful Features
            </div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              Everything You Need
            </h2>
            <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed max-w-3xl">
              Comprehensive tools to organize successful football events with professional-grade features
            </p>
          </div>
        </div>

        <div className="mx-auto grid max-w-5xl items-center gap-6 py-12 lg:grid-cols-3 lg:gap-12">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group flex flex-col justify-center space-y-4 border rounded-xl p-6 shadow-sm bg-card hover:shadow-xl transition-all duration-500 hover:scale-105 hover:-translate-y-2 animate-fade-in-up"
              style={{ animationDelay: feature.delay }}
            >
              <div
                className={`w-16 h-16 rounded-xl bg-gradient-to-br ${feature.gradient} p-4 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6`}
              >
                <feature.icon className="h-8 w-8 text-white" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold group-hover:text-blue-600 transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors duration-300">
                  {feature.description}
                </p>
              </div>
              <div className="w-0 h-1 bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-500 group-hover:w-full rounded-full"></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
