import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy, Calendar, Users, Activity, ArrowRight } from "lucide-react"

export default function DashboardPage() {
  // This would normally be fetched from an API
  const stats = {
    tournaments: 4,
    upcomingMatches: 8,
    teams: 12,
    players: 230,
  }

  const upcomingMatches = [
    {
      id: 1,
      homeTeam: "FC United",
      awayTeam: "City Rovers",
      tournament: "Summer League 2024",
      date: "June 15, 2024",
      time: "15:00",
    },
    {
      id: 2,
      homeTeam: "Athletic FC",
      awayTeam: "Sporting Club",
      tournament: "Summer League 2024",
      date: "June 15, 2024",
      time: "17:30",
    },
    {
      id: 3,
      homeTeam: "Real FC",
      awayTeam: "United Stars",
      tournament: "Champions Cup",
      date: "July 10, 2024",
      time: "19:00",
    },
  ]

  const activeTournaments = [
    {
      id: 1,
      name: "Summer League 2024",
      teams: 12,
      matches: 66,
      completed: 0,
      progress: 0,
    },
    {
      id: 2,
      name: "Champions Cup",
      teams: 8,
      matches: 28,
      completed: 0,
      progress: 0,
    },
  ]

  return (
    <div className="container px-4 py-8 md:px-6 md:py-12">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Tournaments</CardTitle>
            <Trophy className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.tournaments}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Matches</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.upcomingMatches}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Registered Teams</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.teams}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Players</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.players}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Upcoming Matches</CardTitle>
            <CardDescription>Next scheduled matches across all tournaments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingMatches.map((match) => (
                <div key={match.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium">
                      {match.homeTeam} vs {match.awayTeam}
                    </p>
                    <p className="text-sm text-gray-500">{match.tournament}</p>
                    <p className="text-sm text-gray-500">
                      {match.date} • {match.time}
                    </p>
                  </div>
                  <Link href={`/matches/${match.id}`}>
                    <Button variant="ghost" size="sm">
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <Link href="/matches" className="w-full">
              <Button variant="outline" className="w-full">
                View All Matches
              </Button>
            </Link>
          </CardFooter>
        </Card>

        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Active Tournaments</CardTitle>
            <CardDescription>Currently running tournaments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeTournaments.map((tournament) => (
                <div key={tournament.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{tournament.name}</p>
                    <Link href={`/tournaments/${tournament.id}`}>
                      <Button variant="ghost" size="sm">
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{tournament.teams} Teams</span>
                    <span>
                      {tournament.completed}/{tournament.matches} Matches
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${tournament.progress}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <Link href="/tournaments" className="w-full">
              <Button variant="outline" className="w-full">
                View All Tournaments
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
