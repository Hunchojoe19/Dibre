"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useFootballStore } from "@/lib/store"

export default function CreateTeamPage() {
  const router = useRouter();
  const addTeam = useFootballStore((state) => state.addTeam);
  const tournaments = useFootballStore((state) => state.tournaments);
  
  const [formData, setFormData] = useState({
    name: "",
    logo: "",
    players: 0,
    tournaments: [] as string[],
    wins: 0,
    draws: 0,
    losses: 0
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "players" ? Number.parseInt(value) || 0 : value
    });
  };
  
  const handleTournamentToggle = (tournamentName: string) => {
    setFormData(prev => {
      const tournaments = prev.tournaments.includes(tournamentName)
        ? prev.tournaments.filter(t => t !== tournamentName)
        : [...prev.tournaments, tournamentName];
      
      return { ...prev, tournaments };
    });
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    
    try {
      // Validate form
      if (!formData.name) {
        throw new Error("Team name is required");
      }
      
      // In a real app, this would call the API
      // const response = await teamApi.create(formData);
      // const newTeam = response.data;
      
      // For now, we'll just use the local store
      addTeam(formData);
      
      // Redirect to teams page
      router.push("/teams");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create team");
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Create a team</CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-5">
            {error && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/50 dark:text-red-400">{error}</div>
            )}
            <div className="space-y-2">
              <Label htmlFor="name">Team name</Label>
              <Input id="name" name="name" value={formData.name} onChange={handleChange} required placeholder="e.g. Lekki Lions" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="logo">Logo URL (optional)</Label>
              <Input id="logo" name="logo" value={formData.logo} onChange={handleChange} placeholder="https://..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="players">Number of players</Label>
              <Input id="players" name="players" type="number" min={0} value={formData.players} onChange={handleChange} />
            </div>
            {tournaments.length > 0 && (
              <div className="space-y-2">
                <Label>Tournaments</Label>
                <div className="flex flex-wrap gap-2">
                  {tournaments.map((t) => {
                    const selected = formData.tournaments.includes(t.name)
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleTournamentToggle(t.name)}
                        className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                          selected ? "border-transparent bg-primary text-primary-foreground" : "hover:bg-muted"
                        }`}
                      >
                        {t.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.push("/teams")}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create team"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
