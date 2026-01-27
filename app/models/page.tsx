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
import type { ProductModel } from "@/types/quote"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"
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

export default function ModelsEditPage() {
  const { user, isLoading: authLoading } = useAuth()
  const { toast } = useToast()
  const [models, setModels] = useState<ProductModel[]>([])
  const [selectedModel, setSelectedModel] = useState<ProductModel | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [formData, setFormData] = useState<Partial<ProductModel>>({})
  const [isNewModel, setIsNewModel] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<ProductModel | null>(null)

  const isAuthorized = user && (isCFO(user.email) || isAdmin(user.email))

  useEffect(() => {
    if (!authLoading && !isAuthorized) {
      return
    }
    loadModels()
  }, [authLoading, isAuthorized])

  useEffect(() => {
    if (selectedModel && !isNewModel) {
      setFormData({
        id: selectedModel.id,
        name: selectedModel.name,
        basePrice: selectedModel.basePrice,
        maxPrice: selectedModel.maxPrice,
        productType: selectedModel.productType,
        description: selectedModel.description,
        baseDimensions: selectedModel.baseDimensions,
        squareFootage: selectedModel.squareFootage,
        bedrooms: selectedModel.bedrooms,
        bathrooms: selectedModel.bathrooms,
        features: selectedModel.features || [],
        image: selectedModel.image,
        galleryUrl: selectedModel.galleryUrl,
        certifiedBuildPercent: selectedModel.certifiedBuildPercent,
      })
    }
  }, [selectedModel, isNewModel])

  const loadModels = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/models")
      const data = await response.json()
      if (data.success) {
        setModels(data.models || [])
        if (data.models && data.models.length > 0 && !selectedModel) {
          setSelectedModel(data.models[0])
        }
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to load models",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error loading models:", error)
      toast({
        title: "Error",
        description: "Failed to load models",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateNew = () => {
    setIsNewModel(true)
    setSelectedModel(null)
    setFormData({
      id: "",
      name: "",
      basePrice: 0,
      productType: "tiny-homes",
      description: "",
      baseDimensions: { width: 0, length: 0, height: 0 },
      squareFootage: 0,
      bedrooms: 0,
      bathrooms: 0,
      features: [],
      image: "",
      galleryUrl: "",
      certifiedBuildPercent: undefined,
    })
  }

  const handleSave = async () => {
    if (isNewModel) {
      // Create new model
      if (!formData.id || !formData.name || !formData.productType || !formData.basePrice) {
        toast({
          title: "Error",
          description: "Please fill in all required fields (ID, Name, Product Type, Base Price)",
          variant: "destructive",
        })
        return
      }

      setIsSaving(true)
      try {
        const response = await fetch("/api/models", {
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
            description: "Model created successfully",
          })
          setIsNewModel(false)
          await loadModels()
          if (data.model) {
            setSelectedModel(data.model)
          }
        } else {
          toast({
            title: "Error",
            description: data.error || "Failed to create model",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("Error creating model:", error)
        toast({
          title: "Error",
          description: "Failed to create model",
          variant: "destructive",
        })
      } finally {
        setIsSaving(false)
      }
    } else {
      // Update existing model
      if (!selectedModel) return

      setIsSaving(true)
      try {
        const response = await fetch("/api/models", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: selectedModel.id,
            ...formData,
          }),
        })

        const data = await response.json()
        if (data.success) {
          toast({
            title: "Success",
            description: "Model updated successfully",
          })
          await loadModels()
          if (data.model) {
            setSelectedModel(data.model)
          }
        } else {
          toast({
            title: "Error",
            description: data.error || "Failed to update model",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("Error saving model:", error)
        toast({
          title: "Error",
          description: "Failed to save model",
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
      const response = await fetch(`/api/models?id=${pendingDelete.id}`, {
        method: "DELETE",
      })

      const data = await response.json()
      if (data.success) {
        toast({
          title: "Success",
          description: "Model deleted successfully",
        })
        setPendingDelete(null)
        setDeleteConfirmOpen(false)
        // Clear selection if deleted model was selected
        if (selectedModel?.id === pendingDelete.id) {
          setSelectedModel(null)
          setIsNewModel(false)
        }
        await loadModels()
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to delete model",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error deleting model:", error)
      toast({
        title: "Error",
        description: "Failed to delete model",
        variant: "destructive",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const handleCancelNew = () => {
    setIsNewModel(false)
    setFormData({})
    if (models.length > 0) {
      setSelectedModel(models[0])
    } else {
      setSelectedModel(null)
    }
  }

  const handleFeatureChange = (index: number, value: string) => {
    const newFeatures = [...(formData.features || [])]
    newFeatures[index] = value
    setFormData({ ...formData, features: newFeatures })
  }

  const addFeature = () => {
    const newFeatures = [...(formData.features || []), ""]
    setFormData({ ...formData, features: newFeatures })
  }

  const removeFeature = (index: number) => {
    const newFeatures = formData.features?.filter((_, i) => i !== index) || []
    setFormData({ ...formData, features: newFeatures })
  }

  const filteredModels = models.filter((model) =>
    model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    model.id.toLowerCase().includes(searchQuery.toLowerCase())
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
            <p>You do not have permission to access the model management page.</p>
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
              <h2 className="text-xl font-bold text-gray-900">Models</h2>
              <Button onClick={handleCreateNew} size="sm" className="flex items-center gap-1">
                <Plus className="w-4 h-4" />
                New
              </Button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search models..."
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
            ) : filteredModels.length === 0 ? (
              <div className="text-center py-8 text-gray-500">No models found</div>
            ) : (
              <div className="space-y-1">
                {filteredModels.map((model) => (
                  <div
                    key={model.id}
                    className={`group flex items-center gap-2 rounded-lg transition-colors ${
                      selectedModel?.id === model.id
                        ? "bg-blue-50 border-2 border-blue-500"
                        : "hover:bg-gray-50 border-2 border-transparent"
                    }`}
                  >
                    <button
                      onClick={() => {
                        setIsNewModel(false)
                        setSelectedModel(model)
                      }}
                      className="flex-1 text-left p-3"
                    >
                      <div className="font-medium text-sm">{model.name}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {model.productType} • ${model.basePrice.toLocaleString()}
                      </div>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity mr-2 h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={(e) => {
                        e.stopPropagation()
                        setPendingDelete(model)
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
          {selectedModel || isNewModel ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{isNewModel ? "Create New Model" : `Edit Model: ${selectedModel?.name}`}</CardTitle>
                  {!isNewModel && selectedModel && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        setPendingDelete(selectedModel)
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
                    <Label htmlFor="id">Model ID *</Label>
                    <Input
                      id="id"
                      value={formData.id || ""}
                      onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                      disabled={!isNewModel}
                      className={isNewModel ? "" : "bg-gray-50"}
                      placeholder="e.g., finished-clearwater"
                    />
                    <p className="text-xs text-gray-500 mt-1">{isNewModel ? "Unique identifier for the model" : "ID cannot be changed"}</p>
                  </div>
                  <div>
                    <Label htmlFor="name">Model Name *</Label>
                    <Input
                      id="name"
                      value={formData.name || ""}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="productType">Product Type *</Label>
                    <Select
                      value={formData.productType}
                      onValueChange={(value) =>
                        setFormData({ ...formData, productType: value as ProductModel["productType"] })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select product type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tiny-homes">Tiny Homes</SelectItem>
                        <SelectItem value="cabin-shells">Cabin Shells</SelectItem>
                        <SelectItem value="partials">Partials</SelectItem>
                        <SelectItem value="animal-shelters">Animal Shelters</SelectItem>
                        <SelectItem value="sheds">Sheds</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="squareFootage">Square Footage *</Label>
                    <Input
                      id="squareFootage"
                      type="number"
                      value={formData.squareFootage || ""}
                      onChange={(e) => setFormData({ ...formData, squareFootage: Number(e.target.value) })}
                    />
                  </div>
                </div>

                {/* Pricing */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="basePrice">Base Price ($) *</Label>
                    <Input
                      id="basePrice"
                      type="number"
                      value={formData.basePrice || ""}
                      onChange={(e) => setFormData({ ...formData, basePrice: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxPrice">Max Price ($)</Label>
                    <Input
                      id="maxPrice"
                      type="number"
                      value={formData.maxPrice || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, maxPrice: e.target.value ? Number(e.target.value) : undefined })
                      }
                    />
                  </div>
                </div>

                {/* Dimensions */}
                <div>
                  <Label>Base Dimensions *</Label>
                  <div className="grid grid-cols-3 gap-4 mt-2">
                    <div>
                      <Label htmlFor="width" className="text-xs">
                        Width (ft)
                      </Label>
                      <Input
                        id="width"
                        type="number"
                        value={formData.baseDimensions?.width || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            baseDimensions: {
                              ...formData.baseDimensions!,
                              width: Number(e.target.value),
                            },
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="length" className="text-xs">
                        Length (ft)
                      </Label>
                      <Input
                        id="length"
                        type="number"
                        value={formData.baseDimensions?.length || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            baseDimensions: {
                              ...formData.baseDimensions!,
                              length: Number(e.target.value),
                            },
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="height" className="text-xs">
                        Height (ft)
                      </Label>
                      <Input
                        id="height"
                        type="number"
                        value={formData.baseDimensions?.height || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            baseDimensions: {
                              ...formData.baseDimensions!,
                              height: Number(e.target.value),
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Bedrooms/Bathrooms */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="bedrooms">Bedrooms *</Label>
                    <Input
                      id="bedrooms"
                      type="number"
                      value={formData.bedrooms || ""}
                      onChange={(e) => setFormData({ ...formData, bedrooms: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="bathrooms">Bathrooms *</Label>
                    <Input
                      id="bathrooms"
                      type="number"
                      value={formData.bathrooms || ""}
                      onChange={(e) => setFormData({ ...formData, bathrooms: Number(e.target.value) })}
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description || ""}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                  />
                </div>

                {/* Features */}
                <div>
                  <Label>Features</Label>
                  <div className="space-y-2 mt-2">
                    {formData.features?.map((feature, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          value={feature}
                          onChange={(e) => handleFeatureChange(index, e.target.value)}
                          placeholder="Feature name"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeFeature(index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button type="button" variant="outline" onClick={addFeature} className="w-full">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Feature
                    </Button>
                  </div>
                </div>

                {/* Image & Gallery */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="image">Image Path</Label>
                    <Input
                      id="image"
                      value={formData.image || ""}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="/preview_model/model.jpg"
                    />
                    {formData.image && (
                      <div className="mt-2 w-full min-h-64 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 flex items-center justify-center p-2">
                        <div className="relative w-full h-64">
                          <Image
                            src={formData.image}
                            alt={formData.name || "Model preview"}
                            fill
                            className="object-contain"
                            sizes="(max-width: 768px) 100vw, 50vw"
                            unoptimized
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="galleryUrl">Gallery URL</Label>
                    <Input
                      id="galleryUrl"
                      value={formData.galleryUrl || ""}
                      onChange={(e) => setFormData({ ...formData, galleryUrl: e.target.value })}
                      placeholder="https://photos.google.com/..."
                    />
                    {formData.galleryUrl && (
                      <div className="mt-2">
                        <a
                          href={formData.galleryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:text-blue-800 hover:underline inline-flex items-center gap-1"
                        >
                          Open Gallery
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Certified Build Percent */}
                <div>
                  <Label htmlFor="certifiedBuildPercent">Certified Build Percent (%)</Label>
                  <Input
                    id="certifiedBuildPercent"
                    type="number"
                    value={formData.certifiedBuildPercent || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        certifiedBuildPercent: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="20"
                  />
                </div>

                {/* Save/Cancel Buttons */}
                <div className="flex justify-end gap-2 pt-4 border-t">
                  {isNewModel && (
                    <Button variant="outline" onClick={handleCancelNew}>
                      Cancel
                    </Button>
                  )}
                  <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {isNewModel ? "Creating..." : "Saving..."}
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        {isNewModel ? "Create Model" : "Save Changes"}
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-gray-500">
                <p className="mb-4">No model selected</p>
                <Button onClick={handleCreateNew} className="flex items-center gap-2 mx-auto">
                  <Plus className="w-4 h-4" />
                  Create New Model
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
            <AlertDialogTitle>Delete Model?</AlertDialogTitle>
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
