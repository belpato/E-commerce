"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getUserById, getEventById } from "@/lib/data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"
import { User, Mail, CalendarPlus, Ticket } from "lucide-react" // Added icons

interface UserProfile {
  id: string
  username: string
  email: string
  eventsCreated: string[]
  bookedEvents: string[]
}

interface EventSummary {
  id: string
  title: string
  date: string
  location: string
}

export default function ProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [createdEvents, setCreatedEvents] = useState<EventSummary[]>([])
  const [bookedEvents, setBookedEvents] = useState<EventSummary[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true)
      if (typeof window !== "undefined") {
        const userId = localStorage.getItem("userId")
        if (!userId) {
          toast({
            title: "Login Required",
            description: "You need to be logged in to view your profile.",
            variant: "destructive",
          })
          router.push("/login?redirect=/profile")
          return
        }

        const userData = await getUserById(userId)
        if (userData) {
          setUser(userData)

          // Fetch details for created events
          const createdEventDetails = await Promise.all(
            userData.eventsCreated.map(async (eventId) => {
              const event = await getEventById(eventId)
              return event ? { id: event.id, title: event.title, date: event.date, location: event.location } : null
            }),
          )
          setCreatedEvents(createdEventDetails.filter(Boolean) as EventSummary[])

          // Fetch details for booked events
          const bookedEventDetails = await Promise.all(
            userData.bookedEvents.map(async (eventId) => {
              const event = await getEventById(eventId)
              return event ? { id: event.id, title: event.title, date: event.date, location: event.location } : null
            }),
          )
          setBookedEvents(bookedEventDetails.filter(Boolean) as EventSummary[])
        } else {
          toast({
            title: "User Not Found",
            description: "Could not retrieve user data.",
            variant: "destructive",
          })
          router.push("/login")
        }
      }
      setLoading(false)
    }
    fetchUserData()
  }, [router])

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("userId")
    }
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    })
    router.push("/login")
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-100px)]">
        <p className="text-lg text-muted-foreground">Loading profile...</p>
      </div>
    )
  }

  if (!user) {
    return null // Should be handled by router.push("/login") in useEffect
  }

  return (
    <div className="container mx-auto py-8">
      <Card className="w-full max-w-2xl mx-auto shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">Your Profile</CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-400">
            Manage your account and view your events.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-8">
          <div className="grid gap-3">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Account Details</h2>
            <div className="flex items-center text-lg text-gray-700 dark:text-gray-300">
              <User className="mr-3 h-5 w-5 text-purple-600" />
              <strong>Username:</strong> <span className="ml-2">{user.username}</span>
            </div>
            <div className="flex items-center text-lg text-gray-700 dark:text-gray-300">
              <Mail className="mr-3 h-5 w-5 text-purple-600" />
              <strong>Email:</strong> <span className="ml-2">{user.email}</span>
            </div>
          </div>

          <Separator />

          <div className="grid gap-3">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Your Created Events</h2>
            {createdEvents.length === 0 ? (
              <p className="text-muted-foreground text-base">You haven&apos;t created any events yet.</p>
            ) : (
              <ul className="space-y-2">
                {createdEvents.map((event) => (
                  <li key={event.id} className="flex items-center text-lg">
                    <CalendarPlus className="mr-3 h-5 w-5 text-blue-600" />
                    <Link href={`/events/${event.id}`} className="text-blue-600 hover:underline font-medium">
                      {event.title} - {event.date} ({event.location})
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Button asChild className="mt-4 self-start bg-purple-600 hover:bg-purple-700">
              <Link href="/events/create">Create New Event</Link>
            </Button>
          </div>

          <Separator />

          <div className="grid gap-3">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Your Booked Events</h2>
            {bookedEvents.length === 0 ? (
              <p className="text-muted-foreground text-base">You haven&apos;t booked any events yet.</p>
            ) : (
              <ul className="space-y-2">
                {bookedEvents.map((event) => (
                  <li key={event.id} className="flex items-center text-lg">
                    <Ticket className="mr-3 h-5 w-5 text-green-600" />
                    <Link href={`/events/${event.id}`} className="text-green-600 hover:underline font-medium">
                      {event.title} - {event.date} ({event.location})
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Separator />

          <Button variant="destructive" onClick={handleLogout} className="w-full py-2 text-lg">
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
