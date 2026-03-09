import { type NextRequest, NextResponse } from "next/server"
import { withRole, type AuthenticatedRequest } from "@/lib/auth-middleware"

// Mock data - in a real app, this would come from a database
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
    createdBy: "1",
    createdAt: new Date().toISOString(),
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
    createdBy: "2",
    createdAt: new Date().toISOString(),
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
    createdBy: "1",
    createdAt: new Date().toISOString(),
  },
]

// GET /api/matches - Public route
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const tournament = searchParams.get("tournament") || ""
    const status = searchParams.get("status") || ""

    let filteredMatches = matches

    if (tournament) {
      filteredMatches = filteredMatches.filter((match) =>
        match.tournament.toLowerCase().includes(tournament.toLowerCase()),
      )
    }

    if (status) {
      filteredMatches = filteredMatches.filter((match) => match.status === status)
    }

    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedMatches = filteredMatches.slice(startIndex, endIndex)

    return NextResponse.json({
      data: paginatedMatches,
      pagination: {
        page,
        limit,
        total: filteredMatches.length,
        totalPages: Math.ceil(filteredMatches.length / limit),
      },
      success: true,
    })
  } catch (error) {
    console.error("Error fetching matches:", error)
    return NextResponse.json({ error: "Failed to fetch matches" }, { status: 500 })
  }
}

// POST /api/matches - Requires organizer or admin role
export const POST = withRole(["organizer", "admin"])(async (req: AuthenticatedRequest) => {
  try {
    const match = await req.json()

    // Validate required fields
    if (!match.homeTeam || !match.awayTeam || !match.tournament || !match.date || !match.time || !match.venue) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // In a real app, this would be saved to a database
    const newMatch = {
      id: Date.now(),
      ...match,
      status: match.status || "Scheduled",
      createdBy: req.user?.userId,
      createdAt: new Date().toISOString(),
    }

    matches.push(newMatch)

    return NextResponse.json(
      {
        data: newMatch,
        message: "Match created successfully",
        success: true,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating match:", error)
    return NextResponse.json({ error: "Failed to create match" }, { status: 500 })
  }
})
