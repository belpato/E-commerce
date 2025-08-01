"use client"

import Link from "next/link"
import { Package2, ShoppingCart, User, PlusCircle, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export function Header() {
  const [userId, setUserId] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (typeof window !== "undefined") {
      setUserId(localStorage.getItem("userId"))
    }
  }, [])

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("userId")
      setUserId(null)
      router.push("/login")
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <Link href="/" className="flex items-center gap-2 font-semibold">
        <Package2 className="h-6 w-6" />
        <span className="sr-only">Event Platform</span>
        <span className="hidden sm:inline">Eventify</span>
      </Link>
      <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
        <Link href="/" className="text-foreground transition-colors hover:text-foreground">
          <Home className="h-4 w-4 mr-1 inline-block" />
          Events
        </Link>
        {userId && (
          <Link href="/events/create" className="text-muted-foreground transition-colors hover:text-foreground">
            <PlusCircle className="h-4 w-4 mr-1 inline-block" />
            Create Event
          </Link>
        )}
        {userId && (
          <Link href="/cart" className="text-muted-foreground transition-colors hover:text-foreground">
            <ShoppingCart className="h-4 w-4 mr-1 inline-block" />
            Cart
          </Link>
        )}
        {userId && (
          <Link href="/profile" className="text-muted-foreground transition-colors hover:text-foreground">
            <User className="h-4 w-4 mr-1 inline-block" />
            Profile
          </Link>
        )}
      </nav>
      <div className="ml-auto flex items-center gap-4">
        {userId ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full">
                <User className="h-5 w-5" />
                <span className="sr-only">Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile">Profile</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button asChild>
            <Link href="/login">Login</Link>
          </Button>
        )}
      </div>
    </header>
  )
}
