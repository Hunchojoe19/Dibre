import { NextResponse } from "next/server"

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
]

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const tournament = tournaments.find((t) => t.id === id)

    if (!tournament) {
      return NextResponse.json({ error: "Tournament not found" }, { status: 404 })
    }

    return NextResponse.json(tournament)
  } catch (error) {
    console.error("Error fetching tournament:", error)
    return NextResponse.json({ error: "Failed to fetch tournament" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const updatedData = await request.json()

    // In a real app, this would update a database record
    // For now, we'll just return the merged data

    return NextResponse.json({
      id,
      ...updatedData,
    })
  } catch (error) {
    console.error("Error updating tournament:", error)
    return NextResponse.json({ error: "Failed to update tournament" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    // In a real app, this would delete from a database
    // For now, we'll just return a success message

    return NextResponse.json({ message: `Tournament ${id} deleted successfully` })
  } catch (error) {
    console.error("Error deleting tournament:", error)
    return NextResponse.json({ error: "Failed to delete tournament" }, { status: 500 })
  }
}
