"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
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
  
  // Mock data for tournaments
  const mockTournaments = [
    { i
