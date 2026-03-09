"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useFootballStore } from "@/lib/store"

export default function CreateMatchPage() {
  const router = useRouter()
  const addMatch = useFootballStore((state) => state.addMatch)
  const tournaments = useFootballStore((state) => state.tournaments)
  const teams = useFootballStore((state) => state.teams)

  const [formData, setFormData] = useState({
    homeTeam: "",
    awayTeam: "",
    tournament: "",
    date: "",
    time: "",
    venue: "",
    status: "Scheduled",
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError("")

    try {
      // Validate form
      if (
        !formData.homeTeam ||
        !formData.awayTeam ||
        !formData.tournament ||
        !formData.date ||
        !formData.time ||
        !formData.venue
      ) {
        throw new Error("Please fill in all required fields")
      }

      if (formData.homeTeam === formData.awayTeam) {
        throw new Error("Home team and away team cannot be the same")
      }

      // In a real app, this would call the API
      // const response = await matchApi.create(formData);
      // const newMatch = response.data;

      // For now, we'll just use the local store
      addMatch(formData)

      // Redirect to matches page
      router.push("/matches")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create match")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Mock data for dropdowns
  const mockTournaments = [
    { id: 1, name: "Summer League 2024" },
    { id: 2, name: "Champions Cup" },
    { id: 3, name: "Youth Tournament" },
    { id: 4, name: "Veterans League" },
  ]

  const mockTeams = [
    { id: 1, name: "FC United" },
    { id: 2, name: "City Rovers" },
    { id: 3, name: "Athletic FC" },
    { id: 4, name: "Sporting Club" },
    { id: 5, name: "Real FC" },
    { id: 6, name: "United Stars" },
  ]

  return (
    <div className="container px-4 py-8 md:px-6 md:py-12">
      <h1 className="text-3xl font-bold mb-8">Schedule Match</h1>

      <Card className="max-w-2xl mx-auto">
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Match Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">{error}</div>}

            <div className="space-y-2">
              <Label htmlFor="tournament">Tournament *</Label>
              <Select value={formData.tournament} onValueChange={(value) => handleSelectChange("tournament", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select tournament" />
                </SelectTrigger>
                <SelectContent>
                  {mockTournaments.map((tournament) => (
                    <SelectItem key={tournament.id} value={tournament.name}>
                      {tournament.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="homeTeam">Home Team *</Label>
                <Select value={formData.homeTeam} onValueChange={(value) => handleSelectChange("homeTeam", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select home team" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockTeams.map((team) => (
                      <SelectItem key={team.id} value={team.name}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="awayTeam">Away Team *</Label>
                <Select value={formData.awayTeam} onValueChange={(value) => handleSelectChange("awayTeam", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select away team" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockTeams.map((team) => (
                      <SelectItem key={team.id} value={team.name}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <Input id="date" name="date" type="date" value={formData.date} onChange={handleChange} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="time">Time *</Label>
                <Input id="time" name="time" type="time" value={formData.time} onChange={handleChange} required />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="venue">Venue *</Label>
              <Input id="venue" name="venue" value={formData.venue} onChange={handleChange} required />
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isSubmitting}>
              {isSubmitting ? "Scheduling..." : "Schedule Match"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
