"use client"

import { useAuth } from "@/context/auth-context"
import { Button } from "@/components/ui/button"
import { HelpDialog } from "@/components/help-dialog"
import { LogOut, User } from "lucide-react"

export function AuthHeader() {
  const { user, logout } = useAuth()

  if (!user) return null

  return (
    <div className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <User className="w-5 h-5 text-gray-500" />
          <span className="text-sm text-gray-700">Welcome, {user.email}</span>
        </div>
        <div className="flex items-center gap-3">
          <HelpDialog />
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  )
}
