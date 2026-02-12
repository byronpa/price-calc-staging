"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/context/auth-context"
import { isCFO, isAdmin } from "@/lib/roles"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Save, Search, X, Plus, Trash2 } from "lucide-react"
import type { OptionItem } from "@/lib/database-options"
import { useToast } from "@/hooks/use-toast"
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

export default function OptionsEditPage() {
  const { user, isLoading: authLoading } = useAuth()
  const { toast } = useToast()
  const [options, setOptions] = useState<OptionItem[]>([])
  const [selectedOption, setSelectedOption] = useState<OptionItem | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [formData, setFormData] = useState<Partial<OptionItem>>({})
  const [isNewOption, setIsNewOption] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<OptionItem | null>(null)

  const isAuthorized = user && (isCFO(user.email) || isAdmin(user.email))

  useEffect(() => {
    if (!authLoading && !isAuthorized) {
      return
    }
    loadOptions()
  }, [authLoading, isAuthorized])

  useEffect(() => {
    if (selectedOption && !isNewOption) {
      setFormData({
        id: selectedOption.id,
        name: selectedOption.name,
        unitPrice: selectedOption.unitPrice,
        basePrice: selectedOption.basePrice,
        unit: selectedOption.unit,
        category: selectedOption.category,
        productType: selectedOption.productType,
        description: selectedOption.description,
        calculatedBy: selectedOption.calculatedBy,
        defaultQuantity: selectedOption.defaultQuantity,
        packages: selectedOption.packages || [],
        multiplier: selectedOption.multiplier,
        applicableToSizes: selectedOption.applicableToSizes || [],
        required: selectedOption.required,
        compatibility: selectedOption.compatibility || [],
        minSize: selectedOption.minSize,
        maxSize: selectedOption.maxSize,
        features: selectedOption.features || [],
        squareFootage: selectedOption.squareFootage,
        bedrooms: selectedOption.bedrooms,
        bathrooms: selectedOption.bathrooms,
        baseDimensions: selectedOption.baseDimensions,
        maxPrice: selectedOption.maxPrice,
        certifiedBuildPercent: selectedOption.certifiedBuildPercent,
        image: selectedOption.image,
      })
    }
  }, [selectedOption, isNewOption])

  const loadOptions = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/options")
      const data = await response.json()
      if (data.success) {
        setOptions(data.options || [])
        if (data.options && data.options.length > 0 && !selectedOption) {
          setSelectedOption(data.options[0])
        }
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to load options",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error loading options:", error)
      toast({
        title: "Error",
        description: "Failed to load options",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateNew = () => {
    setIsNewOption(true)
    setSelectedOption(null)
    setFormData({
      id: "",
      name: "",
      unitPrice: 0,
      unit: "each",
      category: "",
      productType: "tiny-homes",
      description: "",
      calculatedBy: "unit",
      defaultQuantity: 1,
      packages: [],
      required: false,
    })
  }

  const handleSave = async () => {
    if (isNewOption) {
      // Create new option
      if (!formData.id || !formData.name || !formData.productType || formData.unitPrice === undefined) {
        toast({
          title: "Error",
          description: "Please fill in all required fields (ID, Name, Product Type, Unit Price)",
          variant: "destructive",
        })
        return
      }

      setIsSaving(true)
      try {
        const response = await fetch("/api/options", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        })

        const data = await response.json()
        if (data.success) {
          toast({
            title: "Success",
            description: "Option created successfully",
          })
          setIsNewOption(false)
          await loadOptions()
          if (data.option) {
            setSelectedOption(data.option)
          }
        } else {
          toast({
            title: "Error",
            description: data.error || "Failed to create option",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("Error creating option:", error)
        toast({
          title: "Error",
          description: "Failed to create option",
          variant: "destructive",
        })
      } finally {
        setIsSaving(false)
      }
    } else {
      // Update existing option
      if (!selectedOption) return

      setIsSaving(true)
      try {
        const response = await fetch("/api/options", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: selectedOption.id,
            ...formData,
          }),
        })

        const data = await response.json()
        if (data.success) {
          toast({
            title: "Success",
            description: "Option updated successfully",
          })
          await loadOptions()
          if (data.option) {
            setSelectedOption(data.option)
          }
        } else {
          toast({
            title: "Error",
            description: data.error || "Failed to update option",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("Error saving option:", error)
        toast({
          title: "Error",
          description: "Failed to save option",
          variant: "destructive",
        })
      } finally {
        setIsSaving(false)
      }
    }
  }

  const handleDelete = async () => {
    if (!pendingDelete) return

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/options?id=${pendingDelete.id}`, {
        method: "DELETE",
      })

      const data = await response.json()
      if (data.success) {
        toast({
          title: "Success",
          description: "Option deleted successfully",
        })
        setPendingDelete(null)
        setDeleteConfirmOpen(false)
        // Clear selection if deleted option was selected
        if (selectedOption?.id === pendingDelete.id) {
          setSelectedOption(null)
          setIsNewOption(false)
        }
        await loadOptions()
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to delete option",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error deleting option:", error)
      toast({
        title: "Error",
        description: "Failed to delete option",
        variant: "destructive",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const handleCancelNew = () => {
    setIsNewOption(false)
    setFormData({})
    if (options.length > 0) {
      setSelectedOption(options[0])
    } else {
      setSelectedOption(null)
    }
  }

  const handleArrayChange = (field: "packages" | "applicableToSizes" | "compatibility" | "features", index: number, value: string) => {
    const newArray = [...(formData[field] || [])]
    newArray[index] = value
    setFormData({ ...formData, [field]: newArray })
  }

  const addArrayItem = (field: "packages" | "applicableToSizes" | "compatibility" | "features") => {
    const newArray = [...(formData[field] || []), ""]
    setFormData({ ...formData, [field]: newArray })
  }

  const removeArrayItem = (field: "packages" | "applicableToSizes" | "compatibility" | "features", index: number) => {
    const newArray = (formData[field] || []).filter((_, i) => i !== index)
    setFormData({ ...formData, [field]: newArray })
  }

  const filteredOptions = options.filter(
    (option) =>
      option.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      option.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      option.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p>You do not have permission to access the options management page.</p>
            <p className="text-sm text-gray-500 mt-2">Only CFO and Admin users can access this page.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen">
        {/* Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Options</h2>
              <Button onClick={handleCreateNew} size="sm" className="flex items-center gap-1">
                <Plus className="w-4 h-4" />
                New
              </Button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search options..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">No options found</div>
            ) : (
              <div className="space-y-1">
                {filteredOptions.map((option) => (
                  <div
                    key={option.id}
                    className={`group flex items-center gap-2 rounded-lg transition-colors ${
                      selectedOption?.id === option.id
                        ? "bg-blue-50 border-2 border-blue-500"
                        : "hover:bg-gray-50 border-2 border-transparent"
                    }`}
                  >
                    <button
                      onClick={() => {
                        setIsNewOption(false)
                        setSelectedOption(option)
                      }}
                      className="flex-1 text-left p-3"
                    >
                      <div className="font-medium text-sm">{option.name}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {option.productType} • {option.category} • ${option.unitPrice.toLocaleString()}
                      </div>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity mr-2 h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={(e) => {
                        e.stopPropagation()
                        setPendingDelete(option)
                        setDeleteConfirmOpen(true)
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {selectedOption || isNewOption ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{isNewOption ? "Create New Option" : `Edit Option: ${selectedOption?.name}`}</CardTitle>
                  {!isNewOption && selectedOption && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        setPendingDelete(selectedOption)
                        setDeleteConfirmOpen(true)
                      }}
                      className="flex items-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="id">Option ID *</Label>
                    <Input
                      id="id"
                      value={formData.id || ""}
                      onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                      disabled={!isNewOption}
                      className={isNewOption ? "" : "bg-gray-50"}
                      placeholder="e.g., standard-windows"
                    />
                    <p className="text-xs text-gray-500 mt-1">{isNewOption ? "Unique identifier for the option" : "ID cannot be changed"}</p>
                  </div>
                  <div>
                    <Label htmlFor="name">Option Name *</Label>
                    <Input
                      id="name"
                      value={formData.name || ""}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Standard Windows"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="productType">Product Type *</Label>
                    <Select
                      value={formData.productType}
                      onValueChange={(value) => setFormData({ ...formData, productType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select product type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tiny-homes">Tiny Homes</SelectItem>
                        <SelectItem value="cabin-shells">Cabin Shells</SelectItem>
                        <SelectItem value="partials">Partials</SelectItem>
                        <SelectItem value="sheds">Sheds</SelectItem>
                        <SelectItem value="products">Products</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Input
                      id="category"
                      value={formData.category || ""}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      placeholder="e.g., Windows"
                    />
                  </div>
                </div>

                {/* Pricing */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="unitPrice">Unit Price ($) *</Label>
                    <Input
                      id="unitPrice"
                      type="number"
                      step="0.01"
                      value={formData.unitPrice || ""}
                      onChange={(e) => setFormData({ ...formData, unitPrice: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="basePrice">Base Price ($)</Label>
                    <Input
                      id="basePrice"
                      type="number"
                      step="0.01"
                      value={formData.basePrice || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, basePrice: e.target.value ? Number(e.target.value) : undefined })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="unit">Unit *</Label>
                    <Input
                      id="unit"
                      value={formData.unit || ""}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      placeholder="e.g., each, sqft, linft"
                    />
                  </div>
                </div>

                {/* Calculation Settings */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="calculatedBy">Calculated By</Label>
                    <Select
                      value={formData.calculatedBy || "unit"}
                      onValueChange={(value: "unit" | "sqft" | "linft" | "custom") =>
                        setFormData({ ...formData, calculatedBy: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unit">Unit</SelectItem>
                        <SelectItem value="sqft">Square Foot</SelectItem>
                        <SelectItem value="linft">Linear Foot</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="defaultQuantity">Default Quantity</Label>
                    <Input
                      id="defaultQuantity"
                      type="number"
                      value={formData.defaultQuantity || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, defaultQuantity: e.target.value ? Number(e.target.value) : undefined })
                      }
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description || ""}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    placeholder="Option description..."
                  />
                </div>

                {/* Packages */}
                <div>
                  <Label>Packages</Label>
                  <div className="space-y-2 mt-2">
                    {formData.packages?.map((pkg, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          value={pkg}
                          onChange={(e) => handleArrayChange("packages", index, e.target.value)}
                          placeholder="Package name"
                        />
                        <Button type="button" variant="outline" size="icon" onClick={() => removeArrayItem("packages", index)}>
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button type="button" variant="outline" onClick={() => addArrayItem("packages")} className="w-full">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Package
                    </Button>
                  </div>
                </div>

                {/* Additional Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="multiplier">Multiplier</Label>
                    <Input
                      id="multiplier"
                      type="number"
                      step="0.01"
                      value={formData.multiplier || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, multiplier: e.target.value ? Number(e.target.value) : undefined })
                      }
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-6">
                    <input
                      type="checkbox"
                      id="required"
                      checked={formData.required || false}
                      onChange={(e) => setFormData({ ...formData, required: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <Label htmlFor="required">Required Option</Label>
                  </div>
                </div>

                {/* Size Constraints */}
                <div>
                  <Label>Size Constraints</Label>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <Label className="text-xs">Min Size (Width x Length)</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          type="number"
                          placeholder="Width"
                          value={formData.minSize?.width || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              minSize: {
                                ...formData.minSize,
                                width: e.target.value ? Number(e.target.value) : undefined,
                                length: formData.minSize?.length || 0,
                              } as any,
                            })
                          }
                        />
                        <Input
                          type="number"
                          placeholder="Length"
                          value={formData.minSize?.length || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              minSize: {
                                ...formData.minSize,
                                width: formData.minSize?.width || 0,
                                length: e.target.value ? Number(e.target.value) : undefined,
                              } as any,
                            })
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs">Max Size (Width x Length)</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          type="number"
                          placeholder="Width"
                          value={formData.maxSize?.width || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              maxSize: {
                                ...formData.maxSize,
                                width: e.target.value ? Number(e.target.value) : undefined,
                                length: formData.maxSize?.length || 0,
                              } as any,
                            })
                          }
                        />
                        <Input
                          type="number"
                          placeholder="Length"
                          value={formData.maxSize?.length || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              maxSize: {
                                ...formData.maxSize,
                                width: formData.maxSize?.width || 0,
                                length: e.target.value ? Number(e.target.value) : undefined,
                              } as any,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Image */}
                <div>
                  <Label htmlFor="image">Image Path</Label>
                  <Input
                    id="image"
                    value={formData.image || ""}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="/images/option.jpg"
                  />
                </div>

                {/* Save/Cancel Buttons */}
                <div className="flex justify-end gap-2 pt-4 border-t">
                  {isNewOption && (
                    <Button variant="outline" onClick={handleCancelNew}>
                      Cancel
                    </Button>
                  )}
                  <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {isNewOption ? "Creating..." : "Saving..."}
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        {isNewOption ? "Create Option" : "Save Changes"}
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-gray-500">
                <p className="mb-4">No option selected</p>
                <Button onClick={handleCreateNew} className="flex items-center gap-2 mx-auto">
                  <Plus className="w-4 h-4" />
                  Create New Option
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Option?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{pendingDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
