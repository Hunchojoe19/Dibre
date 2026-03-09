import { type NextRequest, NextResponse } from "next/server"
import { withRole, type AuthenticatedRequest } from "@/lib/auth-middleware"

// Mock data - in a real app, this would come from a database
const tournaments = [
  {
    id: 1,
    name: "Summer League 2024",
    location: "City Sports Complex",
    startDate: "June 15, 2024",
    endDate: "August 30, 2024",
    teams: 12,
    status: "Upcoming",
    createdBy: "1",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Champions Cup",
    location: "Central Stadium",
    startDate: "July 10, 2024",
    endDate: "July 25, 2024",
    teams: 8,
    status: "Registration Open",
    createdBy: "2",
    createdAt: new Date().toISOString(),
  },
  {
    id: 3,
    name: "Youth Tournament",
    location: "Community Fields",
    startDate: "August 5, 2024",
    endDate: "August 12, 2024",
    teams: 16,
    status: "Registration Open",
    createdBy: "1",
    createdAt: new Date().toISOString(),
  },
  {
    id: 4,
    name: "Veterans League",
    location: "Memorial Stadium",
    startDate: "September 3, 2024",
    endDate: "October 15, 2024",
    teams: 10,
    status: "Planning",
    createdBy: "2",
    createdAt: new Date().toISOString(),
  },
]

// GET /api/tournaments - Public route
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const search = searchParams.get("search") || ""

    let filteredTournaments = tournaments

    if (search) {
      filteredTournaments = tournaments.filter(
        (tournament) =>
          tournament.name.toLowerCase().includes(search.toLowerCase()) ||
          tournament.location.toLowerCase().includes(search.toLowerCase()),
      )
    }

    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedTournaments = filteredTournaments.slice(startIndex, endIndex)

    return NextResponse.json({
      data: paginatedTournaments,
      pagination: {
        page,
        limit,
        total: filteredTournaments.length,
        totalPages: Math.ceil(filteredTournaments.length / limit),
      },
      success: true,
    })
  } catch (error) {
    console.error("Error fetching tournaments:", error)
    return NextResponse.json({ error: "Failed to fetch tournaments" }, { status: 500 })
  }
}

// POST /api/tournaments - Requires organizer or admin role
export const POST = withRole(["organizer", "admin"])(async (req: AuthenticatedRequest) => {
  try {
    const tournament = await req.json()

    // Validate required fields
    if (!tournament.name || !tournament.location || !tournament.startDate || !tournament.endDate) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // In a real app, this would be saved to a database
    const newTournament = {
      id: Date.now(),
      ...tournament,
      createdBy: req.user?.userId,
      createdAt: new Date().toISOString(),
    }

    tournaments.push(newTournament)

    return NextResponse.json(
      {
        data: newTournament,
        message: "Tournament created successfully",
        success: true,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating tournament:", error)
    return NextResponse.json({ error: "Failed to create tournament" }, { status: 500 })
  }
})
