import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Trophy, Plus } from "lucide-react"
import Image from "next/image"

export default function TeamsPage() {
  // This would normally be fetched from an API
  const teams = [
    {
      id: 1,
      name: "FC United",
      logo: "/placeholder.svg?height=80&width=80",
      players: 18,
      tournaments: ["Summer League 2024"],
      wins: 0,
      draws: 0,
      losses: 0,
    },
    {
      id: 2,
      name: "City Rovers",
      logo: "/placeholder.svg?height=80&width=80",
      players: 20,
      tournaments: ["Summer League 2024", "Champions Cup"],
      wins: 0,
      draws: 0,
      losses: 0,
    },
    {
      id: 3,
      name: "Athletic FC",
      logo: "/placeholder.svg?height=80&width=80",
      players: 22,
      tournaments: ["Summer League 2024"],
      wins: 0,
      draws: 0,
      losses: 0,
    },
    {
      id: 4,
      name: "Sporting Club",
      logo: "/placeholder.svg?height=80&width=80",
      players: 19,
      tournaments: ["Summer League 2024", "Champions Cup"],
      wins: 0,
      draws: 0,
      losses: 0,
    },
    {
      id: 5,
      name: "Real FC",
      logo: "/placeholder.svg?height=80&width=80",
      players: 21,
      tournaments: ["Champions Cup"],
      wins: 0,
      draws: 0,
      losses: 0,
    },
    {
      id: 6,
      name: "United Stars",
      logo: "/placeholder.svg?height=80&width=80",
      players: 17,
      tournaments: ["Champions Cup"],
      wins: 0,
      draws: 0,
      losses: 0,
    },
  ]

  return (
    <div className="container px-4 py-8 md:px-6 md:py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Teams</h1>
        <Link href="/teams/create">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="mr-2 h-4 w-4" />
            Register Team
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {teams.map((team) => (
          <Card key={team.id}>
            <CardHeader className="flex flex-row items-center gap-4 pb-2">
              <Image
                src={team.logo || "/placeholder.svg"}
                alt={`${team.name} logo`}
                width={60}
                height={60}
                className="rounded-full border p-1"
              />
              <div>
                <CardTitle>{team.name}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-2 text-gray-500" />
                  <span className="text-sm">{team.players} Players</span>
                </div>
                <div className="flex items-center">
                  <Trophy className="h-4 w-4 mr-2 text-gray-500" />
                  <span className="text-sm">{team.tournaments.join(", ")}</span>
                </div>
                <div className="flex items-center justify-between mt-2 text-sm">
                  <span>W: {team.wins}</span>
                  <span>D: {team.draws}</span>
                  <span>L: {team.losses}</span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t pt-4">
              <div className="flex w-full gap-2">
                <Link href={`/teams/${team.id}`} className="flex-1">
                  <Button variant="outline" className="w-full">
                    View Team
                  </Button>
                </Link>
                <Link href={`/teams/${team.id}/edit`} className="flex-1">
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
