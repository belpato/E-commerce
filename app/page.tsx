import { getEvents } from "@/lib/data"
import { EventCard } from "@/components/event-card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { PlusCircle } from "lucide-react"

export default async function HomePage() {
  const events = await getEvents()

  return (
    <div className="flex flex-col min-h-[calc(100vh-60px)]">
      {/* Hero Section */}
      <section className="relative w-full h-[400px] bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-center text-center text-white overflow-hidden rounded-lg shadow-lg mb-12">
        <img
          src="/placeholder.svg?height=400&width=1200"
          alt="Hero Background"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative z-10 p-6 max-w-3xl mx-auto">
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl drop-shadow-md">
            Discover & Create Unforgettable Events
          </h1>
          <p className="mt-6 text-xl sm:text-2xl leading-8 text-gray-100 drop-shadow-sm">
            Your one-stop platform for finding, booking, and hosting amazing experiences.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              asChild
              className="px-8 py-3 text-lg bg-white text-purple-700 hover:bg-gray-100 transition-colors shadow-lg"
            >
              <Link href="/events/create">
                <PlusCircle className="h-5 w-5 mr-2" />
                Host Your Event
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="px-8 py-3 text-lg border-2 border-white text-white hover:bg-white hover:text-purple-700 transition-colors shadow-lg bg-transparent"
            >
              <Link href="#all-events">Explore Events</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* All Events Section */}
      <section id="all-events" className="container mx-auto py-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-4xl font-bold text-gray-800 dark:text-gray-100">All Events</h2>
          <Button asChild variant="outline">
            <Link href="/events/create">
              <PlusCircle className="h-4 w-4 mr-2" />
              Create New Event
            </Link>
          </Button>
        </div>
        {events.length === 0 ? (
          <p className="text-center text-muted-foreground text-lg py-12">
            No events found. Be the first to create one!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {events.map((event) => (
              <EventCard key={event.id} {...event} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
