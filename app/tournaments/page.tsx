import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy, Calendar, MapPin, ArrowRight, Plus } from "lucide-react"

export default function TournamentsPage() {
  // This would normally be fetched from an API
  const tournaments = [
    {
      id: 1,
      name: "Summer League 2024",
      location: "City Sports Complex",
      startDate: "June 15, 2024",
      endDate: "August 30, 2024",
      teams: 12,
      status: "Upcoming",
    },
    {
      id: 2,
      name: "Champions Cup",
      location: "Central Stadium",
      startDate: "July 10, 2024",
      endDate: "July 25, 2024",
      teams: 8,
      status: "Registration Open",
    },
    {
      id: 3,
      name: "Youth Tournament",
      location: "Community Fields",
      startDate: "August 5, 2024",
      endDate: "August 12, 2024",
      teams: 16,
      status: "Registration Open",
    },
    {
      id: 4,
      name: "Veterans League",
      location: "Memorial Stadium",
      startDate: "September 3, 2024",
      endDate: "October 15, 2024",
      teams: 10,
      status: "Planning",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-8 md:px-6 md:py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Tournaments</h1>
          <Link href="/tournaments/create">
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              Create Tournament
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tournaments.map((tournament) => (
            <Card key={tournament.id} className="overflow-hidden">
              <CardHeader className="bg-blue-50 dark:bg-blue-950/30 pb-4">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl">{tournament.name}</CardTitle>
                  <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300">
                    {tournament.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm">{tournament.location}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm">
                      {tournament.startDate} - {tournament.endDate}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Trophy className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm">{tournament.teams} Teams</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Link href={`/tournaments/${tournament.id}`} className="w-full">
                  <Button variant="outline" className="w-full">
                    View Details
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
