import { cookies } from "next/headers"
import { NextResponse, type NextRequest } from "next/server"
import { DatabaseService } from "@/lib/database"
import { isRepsManager } from "@/lib/roles"

function isManager(email?: string | null) {
  return isRepsManager(email)
}

async function requireManagerSession() {
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get("session")?.value
  if (!sessionToken) return null
  const session = await DatabaseService.getSession(sessionToken)
  if (!session) return null
  return session
}

export async function GET() {
  const session = await requireManagerSession()
  const isMgr = !!(session && isManager(session.email))
  const reps = await DatabaseService.listReps()
  const data = isMgr ? reps : reps.filter((r) => r.active)
  return NextResponse.json({ success: true, reps: data })
}

export async function POST(request: NextRequest) {
  const session = await requireManagerSession()
  if (!session || !isManager(session.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const data = await request.json()
  const { name, email, phone } = data || {}
  if (!name || !email) {
    return NextResponse.json({ error: "Name and email are required" }, { status: 400 })
  }

  try {
    const rep = await DatabaseService.createRep({ name, email, phone })
    return NextResponse.json({ success: true, rep })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Failed to create rep" }, { status: 400 })
  }
}

export async function PUT(request: NextRequest) {
  const session = await requireManagerSession()
  if (!session || !isManager(session.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const data = await request.json()
  const { id, update, newEmail } = data || {}
  if (!id || (!update && !newEmail)) {
    return NextResponse.json({ error: "id and update are required" }, { status: 400 })
  }

  // Change email/id if requested first
  if (typeof newEmail === "string" && newEmail.trim()) {
    try {
      const currentId = String(id).toLowerCase()
      const normalizedNew = newEmail.trim().toLowerCase()
      if (normalizedNew !== currentId) {
        const changed = await DatabaseService.changeRepEmail(currentId, normalizedNew)
        if (!changed) {
          return NextResponse.json({ error: "Rep not found" }, { status: 404 })
        }
        // If also has other updates, apply them to the new id
        if (update && Object.keys(update).length > 0) {
          const finalRep = await DatabaseService.updateRep(normalizedNew, update)
          return NextResponse.json({ success: true, rep: finalRep })
        }
        return NextResponse.json({ success: true, rep: changed })
      }
      // If the email didn't actually change, just fall through to regular update
    } catch (e: any) {
      return NextResponse.json({ error: e?.message || "Failed to change email" }, { status: 400 })
    }
  }

  const rep = await DatabaseService.updateRep(String(id).toLowerCase(), update)
  if (!rep) {
    return NextResponse.json({ error: "Rep not found" }, { status: 404 })
  }
  return NextResponse.json({ success: true, rep })
}

export async function DELETE(request: NextRequest) {
  const session = await requireManagerSession()
  if (!session || !isManager(session.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 })
  }

  const ok = await DatabaseService.deleteRep(String(id).toLowerCase())
  if (!ok) {
    return NextResponse.json({ error: "Rep not found" }, { status: 404 })
  }
  return NextResponse.json({ success: true })
}


