import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Header } from "@/components/header"
import { ThemeProvider } from "@/components/theme-provider" // Import ThemeProvider
import { Toaster } from "@/components/ui/toaster" // Import Toaster for toasts

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Eventify - Your Event Platform",
  description: "Book, view, and create events with ease.",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950">
            {" "}
            {/* Added background color */}
            <Header />
            <main className="flex-1 p-4 md:p-6">{children}</main>
            <Toaster /> {/* Add Toaster component */}
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
