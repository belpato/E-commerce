"use server"

import { v4 as uuidv4 } from "uuid"

// Simulate a database with in-memory storage
// This data will reset on page refresh or server restart
interface User {
  id: string
  username: string
  email: string
  password: string // In a real app, this would be hashed
  eventsCreated: string[] // Array of event IDs created by this user
  bookedEvents: string[] // Array of event IDs booked by this user
}

interface Event {
  id: string
  title: string
  description: string
  date: string
  location: string
  price: number
  creatorId: string
  bookedBy: string[] // Array of user IDs who booked this event
}

interface CartItem {
  userId: string
  eventId: string
}

const users: User[] = [
  {
    id: "user-1",
    username: "john_doe",
    email: "john@example.com",
    password: "password123",
    eventsCreated: [],
    bookedEvents: [],
  },
  {
    id: "user-2",
    username: "jane_smith",
    email: "jane@example.com",
    password: "password123",
    eventsCreated: [],
    bookedEvents: [],
  },
]

const events: Event[] = [
  {
    id: "event-1",
    title: "Tech Conference 2025",
    description:
      "Annual tech conference with industry leaders covering AI, blockchain, and cloud computing. Network with experts and discover the future of technology.",
    date: "2025-09-15",
    location: "Convention Center, San Francisco",
    price: 199.99,
    creatorId: "user-1",
    bookedBy: [],
  },
  {
    id: "event-2",
    title: "Local Music Festival",
    description:
      "An exciting outdoor music festival featuring a diverse lineup of local bands and artists. Enjoy food trucks, art installations, and good vibes.",
    date: "2025-08-20",
    location: "City Park, Austin",
    price: 45.0,
    creatorId: "user-2",
    bookedBy: [],
  },
  {
    id: "event-3",
    title: "Art Exhibition: Modern Masters",
    description:
      "Explore a captivating collection of contemporary art from renowned and emerging artists. A journey through modern expressions and innovative techniques.",
    date: "2025-10-01",
    location: "Art Gallery Downtown, New York",
    price: 25.0,
    creatorId: "user-1",
    bookedBy: [],
  },
  {
    id: "event-4",
    title: "Food Truck Rally",
    description:
      "A delicious gathering of the city's best food trucks. Sample a variety of cuisines, from gourmet burgers to exotic street food.",
    date: "2025-07-25",
    location: "Fairgrounds, Seattle",
    price: 10.0,
    creatorId: "user-2",
    bookedBy: [],
  },
  {
    id: "event-5",
    title: "Community Yoga Session",
    description:
      "Join us for a relaxing and invigorating outdoor yoga session suitable for all levels. Bring your mat and find your zen.",
    date: "2025-08-05",
    location: "Botanical Garden, Denver",
    price: 0.0, // Free event
    creatorId: "user-1",
    bookedBy: [],
  },
]

let cartItems: CartItem[] = []

// --- User Functions ---
export async function getUserByCredentials(email: string, password: string): Promise<User | null> {
  const user = users.find((u) => u.email === email && u.password === password)
  return user || null
}

export async function getUserById(id: string): Promise<User | null> {
  const user = users.find((u) => u.id === id)
  return user || null
}

export async function addUser(username: string, email: string, password: string): Promise<User | null> {
  if (users.some((u) => u.email === email)) {
    return null // User with this email already exists
  }
  const newUser: User = {
    id: uuidv4(),
    username,
    email,
    password,
    eventsCreated: [],
    bookedEvents: [],
  }
  users.push(newUser)
  return newUser
}

export async function updateUser(userId: string, updates: Partial<User>): Promise<User | null> {
  const userIndex = users.findIndex((u) => u.id === userId)
  if (userIndex === -1) return null

  users[userIndex] = { ...users[userIndex], ...updates }
  return users[userIndex]
}

// --- Event Functions ---
export async function getEvents(): Promise<Event[]> {
  return events
}

export async function getEventById(id: string): Promise<Event | null> {
  const event = events.find((e) => e.id === id)
  return event || null
}

export async function createEvent(
  title: string,
  description: string,
  date: string,
  location: string,
  price: number,
  creatorId: string,
): Promise<Event> {
  const newEvent: Event = {
    id: uuidv4(),
    title,
    description,
    date,
    location,
    price,
    creatorId,
    bookedBy: [],
  }
  events.push(newEvent)

  // Add event to creator's created events
  const creator = users.find((u) => u.id === creatorId)
  if (creator) {
    creator.eventsCreated.push(newEvent.id)
  }

  return newEvent
}

export async function bookEvent(eventId: string, userId: string): Promise<boolean> {
  const event = events.find((e) => e.id === eventId)
  const user = users.find((u) => u.id === userId)

  if (!event || !user) {
    return false
  }

  if (!event.bookedBy.includes(userId)) {
    event.bookedBy.push(userId)
  }

  if (!user.bookedEvents.includes(eventId)) {
    user.bookedEvents.push(eventId)
  }
  return true
}

// --- Cart Functions ---
export async function getCartItems(userId: string): Promise<Event[]> {
  const userCartItems = cartItems.filter((item) => item.userId === userId)
  const eventIdsInCart = userCartItems.map((item) => item.eventId)
  return events.filter((event) => eventIdsInCart.includes(event.id))
}

export async function addToCart(userId: string, eventId: string): Promise<boolean> {
  // Check if already in cart
  if (cartItems.some((item) => item.userId === userId && item.eventId === eventId)) {
    return false
  }
  cartItems.push({ userId, eventId })
  return true
}

export async function removeFromCart(userId: string, eventId: string): Promise<boolean> {
  const initialLength = cartItems.length
  cartItems = cartItems.filter((item) => !(item.userId === userId && item.eventId === eventId))
  return cartItems.length < initialLength
}

export async function clearCart(userId: string): Promise<boolean> {
  const initialLength = cartItems.length
  cartItems = cartItems.filter((item) => item.userId !== userId)
  return cartItems.length < initialLength
}
