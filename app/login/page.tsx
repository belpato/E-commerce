"use client"

import type React from "react"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import { addUser, getUserByCredentials } from "@/lib/data"
import { toast } from "@/hooks/use-toast"

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectPath = searchParams.get("redirect") || "/"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLogin) {
      // Handle Login
      const user = await getUserByCredentials(email, password)
      if (user) {
        if (typeof window !== "undefined") {
          localStorage.setItem("userId", user.id)
        }
        toast({
          title: "Login Successful!",
          description: `Welcome back, ${user.username}.`,
        })
        router.push(redirectPath)
      } else {
        toast({
          title: "Login Failed",
          description: "Invalid email or password.",
          variant: "destructive",
        })
      }
    } else {
      // Handle Signup
      if (!username) {
        toast({
          title: "Signup Failed",
          description: "Username is required for signup.",
          variant: "destructive",
        })
        return
      }
      const newUser = await addUser(username, email, password)
      if (newUser) {
        if (typeof window !== "undefined") {
          localStorage.setItem("userId", newUser.id)
        }
        toast({
          title: "Signup Successful!",
          description: `Welcome, ${newUser.username}. Your account has been created.`,
        })
        router.push(redirectPath)
      } else {
        toast({
          title: "Signup Failed",
          description: "User with this email already exists or an error occurred.",
          variant: "destructive",
        })
      }
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-60px)] items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-sm shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">{isLogin ? "Welcome Back!" : "Join Eventify"}</CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-400">
            {isLogin ? "Sign in to your account to continue." : "Create an account to start discovering events."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            {!isLogin && (
              <div className="grid gap-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="john_doe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required={!isLogin}
                />
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full py-2 text-lg bg-purple-600 hover:bg-purple-700">
              {isLogin ? "Login" : "Sign Up"}
            </Button>
          </form>
          <div className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
            {isLogin ? (
              <>
                Don&apos;t have an account?{" "}
                <Link
                  href="#"
                  onClick={() => setIsLogin(false)}
                  className="underline text-purple-600 hover:text-purple-700"
                >
                  Sign up
                </Link>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <Link
                  href="#"
                  onClick={() => setIsLogin(true)}
                  className="underline text-purple-600 hover:text-purple-700"
                >
                  Login
                </Link>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
