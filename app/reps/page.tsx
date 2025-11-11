"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Trash2, Plus, Loader2, Pencil, X, Check } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import { isRepsManager } from "@/lib/roles"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface Rep {
  id: string
  name: string
  email: string
  phone?: string
  active: boolean
}

export default function RepsManagementPage() {
  const { user, isLoading } = useAuth()
  const isManager = isRepsManager(user?.email)
  const [reps, setReps] = useState<Rep[]>([])
  const [isWorking, setIsWorking] = useState(false)
  const [form, setForm] = useState<{ name: string; email: string; phone?: string }>({
    name: "",
    email: "",
    phone: "",
  })
  const [error, setError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<{ name: string; email?: string; phone?: string; active?: boolean }>({
    name: "",
    email: "",
    phone: "",
    active: true,
  })
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null)

  const formatPhoneInput = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 10)
    if (digits.length <= 3) return digits
    if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
  }

  const loadReps = async () => {
    setIsWorking(true)
    setError(null)
    try {
      const res = await fetch("/api/reps", { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to load reps")
      setReps(data.reps || [])
    } catch (e: any) {
      setError(e?.message || "Failed to load reps")
    } finally {
      setIsWorking(false)
    }
  }

  useEffect(() => {
    loadReps()
  }, [])
  if (!isLoading && !isManager) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Access denied</CardTitle>
          </CardHeader>
          <CardContent>
            You do not have permission to access the reps management page.
          </CardContent>
        </Card>
      </div>
    )
  }


  const createRep = async () => {
    setIsWorking(true)
    setError(null)
    try {
      const res = await fetch("/api/reps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to create rep")
      setForm({ name: "", email: "", phone: "" })
      await loadReps()
    } catch (e: any) {
      setError(e?.message || "Failed to create rep")
    } finally {
      setIsWorking(false)
    }
  }

  const removeRep = async (id: string) => {
    setIsWorking(true)
    setError(null)
    try {
      const res = await fetch(`/api/reps?id=${encodeURIComponent(id)}`, { method: "DELETE" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to delete rep")
      await loadReps()
    } catch (e: any) {
      setError(e?.message || "Failed to delete rep")
    } finally {
      setIsWorking(false)
    }
  }

  const beginEdit = (rep: Rep) => {
    setEditingId(rep.id)
    setEditForm({ name: rep.name, email: rep.email, phone: rep.phone, active: rep.active })
  }

  const cancelEdit = () => {
    setEditingId(null)
  }

  const saveEdit = async () => {
    if (!editingId) return
    setIsWorking(true)
    setError(null)
    try {
      const normalizedNewEmail = (editForm.email || "").trim().toLowerCase()
      const payload =
        normalizedNewEmail && normalizedNewEmail !== editingId
          ? {
              id: editingId,
              update: { name: editForm.name, phone: editForm.phone, active: editForm.active },
              newEmail: normalizedNewEmail,
            }
          : {
              id: editingId,
              update: { name: editForm.name, phone: editForm.phone, active: editForm.active },
            }

      const res = await fetch("/api/reps", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to update rep")
      setEditingId(null)
      await loadReps()
    } catch (e: any) {
      setError(e?.message || "Failed to update rep")
    } finally {
      setIsWorking(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Reps Management</h1>
        <p className="text-gray-600">Add or remove sales reps. Managers only.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add New Rep</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="rep-name">Name</Label>
              <Input id="rep-name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="rep-email">Email</Label>
              <Input id="rep-email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="rep-phone">Phone</Label>
              <Input
                id="rep-phone"
                value={form.phone}
                maxLength={12}
                onChange={(e) => setForm((f) => ({ ...f, phone: formatPhoneInput(e.target.value) }))}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={createRep} disabled={isWorking || !form.name || !form.email}>
              {isWorking ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
              Add Rep
            </Button>
          </div>
          {error && <div className="text-sm text-red-600">{error}</div>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reps</CardTitle>
        </CardHeader>
        <CardContent>
          {isWorking ? (
            <div className="flex items-center text-gray-600">
              <Loader2 className="w-4 h-4 animate-spin mr-2" /> Loading reps...
            </div>
          ) : reps.length === 0 ? (
            <div className="text-gray-600">No reps found.</div>
          ) : (
            <div className="divide-y">
              {reps.map((rep) => (
                <div key={rep.id} className="py-3 flex items-center justify-between">
                  {editingId === rep.id ? (
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                      <Input value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
                      <Input
                        value={editForm.email}
                        onChange={(e) => setEditForm((f) => ({ ...f, email: (e.target.value || "").trim().toLowerCase() }))}
                        placeholder="Email"
                      />
                      <Input
                        value={editForm.phone}
                        maxLength={12}
                        onChange={(e) => setEditForm((f) => ({ ...f, phone: formatPhoneInput(e.target.value) }))}
                        placeholder="Phone"
                      />
                    </div>
                  ) : (
                    <div>
                      <div className="font-medium">{rep.name} {!rep.active && <span className="text-xs text-gray-500">(inactive)</span>}</div>
                      <div className="text-sm text-gray-600">{rep.email}{rep.phone ? ` • ${rep.phone}` : ""}</div>
                    </div>
                  )}
                  <div className="flex items-center space-x-2 m-3">
                    {isManager && (
                      editingId === rep.id ? (
                        <>
                          <Button variant="outline" size="sm" onClick={cancelEdit}>
                            <X className="w-4 h-4" />
                          </Button>
                          <Button size="sm" onClick={saveEdit} disabled={isWorking || !editForm.name}>
                            <Check className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <Button variant="outline" size="sm" onClick={() => beginEdit(rep)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                      )
                    )}
                    {isManager && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setPendingDelete({ id: rep.id, name: rep.name })
                          setConfirmOpen(true)
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete rep?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete ? `Are you sure you want to delete ${pendingDelete.name}? This action cannot be undone.` : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (pendingDelete) {
                  await removeRep(pendingDelete.id)
                  setPendingDelete(null)
                }
                setConfirmOpen(false)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}


