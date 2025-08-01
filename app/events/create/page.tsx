"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createEvent } from "@/lib/data"
import { toast } from "@/hooks/use-toast"

export default function CreateEventPage() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState("")
  const [location, setLocation] = useState("")
  const [price, setPrice] = useState("")
  const [creatorId, setCreatorId] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (typeof window !== "undefined") {
      const id = localStorage.getItem("userId")
      if (!id) {
        router.push("/login?redirect=/events/create")
        toast({
          title: "Login Required",
          description: "You need to be logged in to create an event.",
          variant: "destructive",
        })
      } else {
        setCreatorId(id)
      }
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!creatorId) {
      toast({
        title: "Error",
        description: "You must be logged in to create an event.",
        variant: "destructive",
      })
      return
    }

    const parsedPrice = Number.parseFloat(price)
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      toast({
        title: "Invalid Price",
        description: "Please enter a valid positive number for the price.",
        variant: "destructive",
      })
      return
    }

    try {
      await createEvent(title, description, date, location, parsedPrice, creatorId)
      toast({
        title: "Event Created!",
        description: "Your event has been successfully created.",
      })
      router.push("/")
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create event. Please try again.",
        variant: "destructive",
      })
      console.error("Failed to create event:", error)
    }
  }

  if (!creatorId) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-100px)]">
        <p className="text-lg text-muted-foreground">Redirecting to login...</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-[calc(100vh-60px)] justify-center items-center py-8 bg-gray-100 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">Create New Event</CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-400">
            Fill in the details to list your event.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-6">
            <div className="grid gap-2">
              <Label htmlFor="title">Event Title</Label>
              <Input
                id="title"
                placeholder="Summer Music Fest"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="A day of live music and fun!"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={4}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                placeholder="Central Park"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="price">Price ($)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full py-2 text-lg bg-purple-600 hover:bg-purple-700">
              Create Event
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
