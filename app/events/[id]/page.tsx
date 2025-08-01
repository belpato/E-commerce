"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { getEventById, bookEvent, addToCart, getUserById } from "@/lib/data"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CalendarDays, MapPin, DollarSign, User, Users } from "lucide-react" // Added Users icon
import { toast } from "@/hooks/use-toast"

interface EventDetails {
  id: string
  title: string
  description: string
  date: string
  location: string
  price: number
  creatorId: string
  bookedBy: string[]
}

interface CreatorDetails {
  username: string
  email: string
}

export default function EventDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [event, setEvent] = useState<EventDetails | null>(null)
  const [creator, setCreator] = useState<CreatorDetails | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [isBooked, setIsBooked] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (typeof window !== "undefined") {
      setUserId(localStorage.getItem("userId"))
    }

    const fetchEvent = async () => {
      setLoading(true)
      if (id) {
        const eventData = await getEventById(id as string)
        if (eventData) {
          setEvent(eventData)
          if (userId && eventData.bookedBy.includes(userId)) {
            setIsBooked(true)
          }
          const creatorData = await getUserById(eventData.creatorId)
          if (creatorData) {
            setCreator({ username: creatorData.username, email: creatorData.email })
          }
        } else {
          toast({
            title: "Event Not Found",
            description: "The event you are looking for does not exist.",
            variant: "destructive",
          })
          router.push("/")
        }
      }
      setLoading(false)
    }
    fetchEvent()
  }, [id, userId, router])

  const handleBookEvent = async () => {
    if (!userId) {
      toast({
        title: "Login Required",
        description: "You need to be logged in to book an event.",
        variant: "destructive",
      })
      router.push(`/login?redirect=/events/${id}`)
      return
    }
    if (!event) return

    try {
      const success = await bookEvent(event.id, userId)
      if (success) {
        toast({
          title: "Event Booked!",
          description: `You have successfully booked "${event.title}".`,
        })
        setIsBooked(true)
        // Update local event state to reflect booking
        setEvent((prev) => (prev ? { ...prev, bookedBy: [...prev.bookedBy, userId] } : null))
      } else {
        toast({
          title: "Booking Failed",
          description: "Could not book the event. It might already be booked or an error occurred.",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred during booking.",
        variant: "destructive",
      })
      console.error("Booking error:", error)
    }
  }

  const handleAddToCart = async () => {
    if (!userId) {
      toast({
        title: "Login Required",
        description: "You need to be logged in to add an event to your cart.",
        variant: "destructive",
      })
      router.push(`/login?redirect=/events/${id}`)
      return
    }
    if (!event) return

    try {
      const success = await addToCart(userId, event.id)
      if (success) {
        toast({
          title: "Added to Cart!",
          description: `"${event.title}" has been added to your cart.`,
        })
      } else {
        toast({
          title: "Already in Cart",
          description: `"${event.title}" is already in your cart.`,
          variant: "default",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred while adding to cart.",
        variant: "destructive",
      })
      console.error("Add to cart error:", error)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-100px)]">
        <p className="text-lg text-muted-foreground">Loading event details...</p>
      </div>
    )
  }

  if (!event) {
    return null // Should be handled by router.push("/") in useEffect
  }

  return (
    <div className="container mx-auto py-8">
      <Card className="w-full max-w-4xl mx-auto shadow-lg">
        <div className="relative w-full h-64 sm:h-80 md:h-96 overflow-hidden rounded-t-lg">
          <img
            src={`/placeholder.svg?height=384&width=900&query=${encodeURIComponent(event.title)} event banner`}
            alt={`Banner for ${event.title}`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
          <div className="absolute bottom-0 left-0 p-6 text-white">
            <h1 className="text-4xl sm:text-5xl font-extrabold drop-shadow-lg">{event.title}</h1>
          </div>
        </div>
        <CardContent className="grid gap-8 p-6 sm:p-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-2xl font-bold mb-3 text-gray-800 dark:text-gray-100">About This Event</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{event.description}</p>
            </div>
            <div className="grid gap-4">
              <h2 className="text-2xl font-bold mb-1 text-gray-800 dark:text-gray-100">Details</h2>
              <div className="flex items-center text-lg text-gray-700 dark:text-gray-300">
                <CalendarDays className="mr-3 h-6 w-6 text-purple-600" />
                <span>{event.date}</span>
              </div>
              <div className="flex items-center text-lg text-gray-700 dark:text-gray-300">
                <MapPin className="mr-3 h-6 w-6 text-purple-600" />
                <span>{event.location}</span>
              </div>
              <div className="flex items-center text-lg font-semibold text-gray-900 dark:text-gray-50">
                <DollarSign className="mr-3 h-6 w-6 text-green-600" />
                <span>${event.price.toFixed(2)}</span>
              </div>
              {creator && (
                <div className="flex items-center text-lg text-gray-700 dark:text-gray-300">
                  <User className="mr-3 h-6 w-6 text-purple-600" />
                  <span>Created by: {creator.username}</span>
                </div>
              )}
              <div className="flex items-center text-lg text-gray-700 dark:text-gray-300">
                <Users className="mr-3 h-6 w-6 text-purple-600" />
                <span>Booked by: {event.bookedBy.length} people</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 mt-4">
            {isBooked ? (
              <Button disabled className="w-full py-3 text-lg">
                Already Booked
              </Button>
            ) : (
              <Button onClick={handleBookEvent} className="w-full py-3 text-lg bg-purple-600 hover:bg-purple-700">
                Book Event
              </Button>
            )}
            <Button
              variant="outline"
              onClick={handleAddToCart}
              className="w-full py-3 text-lg border-purple-600 text-purple-600 hover:bg-purple-50 hover:text-purple-700 bg-transparent"
            >
              Add to Cart
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
