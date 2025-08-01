import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { CalendarDays, MapPin, DollarSign } from "lucide-react"

interface EventCardProps {
  id: string
  title: string
  description: string
  date: string
  location: string
  price: number
}

export function EventCard({ id, title, description, date, location, price }: EventCardProps) {
  return (
    <Link href={`/events/${id}`} className="block h-full">
      <Card className="h-full flex flex-col hover:shadow-xl transition-all duration-300 ease-in-out transform hover:-translate-y-1">
        <div className="relative w-full h-48 overflow-hidden rounded-t-lg">
          <img
            src={`/placeholder.svg?height=192&width=384&query=${encodeURIComponent(title)} event`}
            alt={`Image for ${title}`}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          />
          <div className="absolute bottom-0 left-0 bg-gradient-to-t from-black/70 to-transparent w-full h-1/2 flex items-end p-4">
            <h3 className="text-white text-xl font-bold">{title}</h3>
          </div>
        </div>
        <CardHeader className="pb-2">
          <CardDescription className="line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
            {description}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow grid gap-2 p-4 pt-0">
          <div className="flex items-center text-sm text-muted-foreground">
            <CalendarDays className="mr-2 h-4 w-4 text-purple-500" />
            <span>{date}</span>
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <MapPin className="mr-2 h-4 w-4 text-purple-500" />
            <span>{location}</span>
          </div>
          <div className="flex items-center text-base font-semibold text-gray-900 dark:text-gray-50 mt-2">
            <DollarSign className="mr-2 h-5 w-5 text-green-600" />
            <span>{price.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
