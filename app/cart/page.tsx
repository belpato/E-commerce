"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCartItems, removeFromCart, bookEvent, clearCart } from "@/lib/data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Trash2, ShoppingCart, CheckCircle } from "lucide-react" // Added CheckCircle icon
import Link from "next/link"
import { toast } from "@/hooks/use-toast"

interface CartEvent {
  id: string
  title: string
  date: string
  location: string
  price: number
}

export default function CartPage() {
  const [cartEvents, setCartEvents] = useState<CartEvent[]>([])
  const [userId, setUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchCart = async () => {
      setLoading(true)
      if (typeof window !== "undefined") {
        const id = localStorage.getItem("userId")
        if (!id) {
          toast({
            title: "Login Required",
            description: "You need to be logged in to view your cart.",
            variant: "destructive",
          })
          router.push("/login?redirect=/cart")
          return
        }
        setUserId(id)
        const items = await getCartItems(id)
        setCartEvents(items)
      }
      setLoading(false)
    }
    fetchCart()
  }, [router])

  const handleRemoveFromCart = async (eventId: string) => {
    if (!userId) return
    try {
      const success = await removeFromCart(userId, eventId)
      if (success) {
        setCartEvents((prev) => prev.filter((event) => event.id !== eventId))
        toast({
          title: "Removed from Cart",
          description: "Event has been removed from your cart.",
        })
      } else {
        toast({
          title: "Error",
          description: "Failed to remove event from cart.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error removing from cart:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      })
    }
  }

  const handleCheckout = async () => {
    if (!userId) {
      toast({
        title: "Login Required",
        description: "You need to be logged in to checkout.",
        variant: "destructive",
      })
      router.push("/login?redirect=/cart")
      return
    }
    if (cartEvents.length === 0) {
      toast({
        title: "Cart is Empty",
        description: "Add events to your cart before checking out.",
        variant: "default",
      })
      return
    }

    let allBookedSuccessfully = true
    for (const event of cartEvents) {
      const success = await bookEvent(event.id, userId)
      if (!success) {
        allBookedSuccessfully = false
        toast({
          title: "Booking Failed",
          description: `Failed to book "${event.title}". Please try again.`,
          variant: "destructive",
        })
      }
    }

    if (allBookedSuccessfully) {
      await clearCart(userId)
      setCartEvents([])
      toast({
        title: "Checkout Successful!",
        description: "All events in your cart have been booked.",
      })
      router.push("/profile") // Redirect to profile to see booked events
    } else {
      toast({
        title: "Partial Checkout",
        description: "Some events could not be booked. Please check your profile for booked events.",
        variant: "destructive",
      })
    }
  }

  const totalAmount = cartEvents.reduce((sum, event) => sum + event.price, 0)

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-100px)]">
        <p className="text-lg text-muted-foreground">Loading cart...</p>
      </div>
    )
  }

  if (!userId) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-100px)]">
        <p className="text-lg text-muted-foreground">Redirecting to login...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <Card className="w-full max-w-2xl mx-auto shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">Your Cart</CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-400">
            Review your selected events before booking.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          {cartEvents.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <ShoppingCart className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <p className="text-lg">Your cart is empty.</p>
              <Button asChild className="mt-6 bg-purple-600 hover:bg-purple-700">
                <Link href="/">Browse Events</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="grid gap-4">
                {cartEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center justify-between p-4 border rounded-lg shadow-sm bg-card text-card-foreground"
                  >
                    <div>
                      <h3 className="font-semibold text-lg">{event.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {event.date} - {event.location}
                      </p>
                      <p className="font-medium text-gray-900 dark:text-gray-50">${event.price.toFixed(2)}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveFromCart(event.id)}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-5 w-5" />
                      <span className="sr-only">Remove from cart</span>
                    </Button>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="flex justify-between items-center font-bold text-2xl text-gray-900 dark:text-gray-50">
                <span>Total:</span>
                <span>${totalAmount.toFixed(2)}</span>
              </div>
              <Button onClick={handleCheckout} className="w-full py-3 text-lg bg-green-600 hover:bg-green-700">
                <CheckCircle className="h-5 w-5 mr-2" />
                Checkout ({cartEvents.length} {cartEvents.length === 1 ? "Event" : "Events"})
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
