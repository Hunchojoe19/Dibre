import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Clock, MapPin, Plus } from "lucide-react"

export default function MatchesPage() {
  // This would normally be fetched from an API
  const matches = [
    {
      id: 1,
      homeTeam: "FC United",
      awayTeam: "City Rovers",
      tournament: "Summer League 2024",
      date: "June 15, 2024",
      time: "15:00",
      venue: "City Sports Complex - Field 1",
      status: "Scheduled",
    },
    {
      id: 2,
      homeTeam: "Athletic FC",
      awayTeam: "Sporting Club",
      tournament: "Summer League 2024",
      date: "June 15, 2024",
      time: "17:30",
      venue: "City Sports Complex - Field 2",
      status: "Scheduled",
    },
    {
      id: 3,
      homeTeam: "Real FC",
      awayTeam: "United Stars",
      tournament: "Champions Cup",
      date: "July 10, 2024",
      time: "19:00",
      venue: "Central Stadium",
      status: "Scheduled",
    },
    {
      id: 4,
      homeTeam: "FC Galaxy",
      awayTeam: "Town FC",
      tournament: "Champions Cup",
      date: "July 10, 2024",
      time: "20:30",
      venue: "Central Stadium",
      status: "Scheduled",
    },
  ]

  return (
    <div className="container px-4 py-8 md:px-6 md:py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Matches</h1>
        <Link href="/matches/create">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="mr-2 h-4 w-4" />
            Schedule Match
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {matches.map((match) => (
          <Card key={match.id}>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{match.tournament}</CardTitle>
                <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-blue-100 text-blue-800">
                  {match.status}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-center space-x-4 py-2">
                  <div className="text-right flex-1">
                    <p className="font-semibold">{match.homeTeam}</p>
                  </div>
                  <div className="text-center text-2xl font-bold">vs</div>
                  <div className="text-left flex-1">
                    <p className="font-semibold">{match.awayTeam}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                    <span className="text-sm">{match.date}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2 text-gray-500" />
                    <span className="text-sm">{match.time}</span>
                  </div>
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                    <span className="text-sm">{match.venue}</span>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t pt-4">
              <div className="flex w-full gap-2">
                <Link href={`/matches/${match.id}`} className="flex-1">
                  <Button variant="outline" className="w-full">
                    Details
                  </Button>
                </Link>
                <Link href={`/matches/${match.id}/edit`} className="flex-1">
                  <Button variant="outline" className="w-full">
                    Edit
                  </Button>
                </Link>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
