"use client"

import { useState, useEffect } from "react"
import { useQuote } from "@/context/quote-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { User, Phone, Mail, Building, MapPin } from "lucide-react"

export function CustomerInfoStep() {
  const { state, dispatch } = useQuote()
  const [formData, setFormData] = useState({
    firstName: state.customer.firstName || "",
    lastName: state.customer.lastName || "",
    phone: state.customer.phone || "",
    email: state.customer.email || "",
    company: state.customer.company || "",
    address: state.customer.address || "",
    city: state.customer.city || "",
    state: state.customer.state || "",
    zipCode: state.customer.zip || "",
    salesRepName: state.salesRep.name || "",
    salesRepPhone: state.salesRep.phone || "",
    salesRepEmail: state.salesRep.email || "",
  })

  const [errors, setErrors] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    salesRepName: "",
    salesRepPhone: "",
    salesRepEmail: "",
  })

  const [isFormValid, setIsFormValid] = useState(false)

  const validateEmail = (email: string) => {
    if (!email) return true // Email is optional
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validatePhone = (phone: string) => {
    if (!phone) return false // Phone is required
    const phoneRegex = /^[+]?[1-9][\d]{0,15}$|^[$$]?[\d]{3}[$$]?[\s-]?[\d]{3}[\s-]?[\d]{4}$/
    return phoneRegex.test(phone.replace(/[\s\-$$$$]/g, ""))
  }

  const validateForm = () => {
    const newErrors = {
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      salesRepName: "",
      salesRepPhone: "",
      salesRepEmail: "",
    }

    // Required field validations
    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required"
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required"
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required"
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number"
    }

    if (formData.email && !validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address"
    }

    if (!formData.salesRepName.trim()) {
      newErrors.salesRepName = "Sales rep name is required"
    }

    if (formData.salesRepPhone && !validatePhone(formData.salesRepPhone)) {
      newErrors.salesRepPhone = "Please enter a valid phone number"
    }

    if (formData.salesRepEmail && !validateEmail(formData.salesRepEmail)) {
      newErrors.salesRepEmail = "Please enter a valid email address"
    }

    setErrors(newErrors)

    // Check if form is valid (no errors and required fields filled)
    const hasErrors = Object.values(newErrors).some((error) => error !== "")
    const requiredFieldsFilled =
      formData.firstName.trim() && formData.lastName.trim() && formData.phone.trim() && formData.salesRepName.trim()

    return !hasErrors && requiredFieldsFilled
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))

    // Clear specific field error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  // Validate form whenever formData changes
  useEffect(() => {
    const isValid = validateForm()
    setIsFormValid(!!isValid)
  }, [formData])

  const handleContinue = () => {
    if (!validateForm()) {
      return
    }

    // Update context with customer info
    dispatch({
      type: "SET_CUSTOMER",
      payload: {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        email: formData.email,
        company: formData.company,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zip: formData.zipCode,
      },
    })

    // Update context with sales rep info
    dispatch({
      type: "SET_SALES_REP",
      payload: {
        name: formData.salesRepName,
        phone: formData.salesRepPhone,
        email: formData.salesRepEmail,
      },
    })

    // Move to next step
    dispatch({ type: "SET_STEP", payload: 1 })
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-6 sm:mb-8">
        <User className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 text-gray-400" />
        <h2 className="text-xl sm:text-2xl font-bold text-wv-navy stellar-heading mb-2">LET'S GET STARTED</h2>
        <p className="text-sm sm:text-base text-gray-600 stellar-body px-4">
          We'll need some basic information to create your custom quote
        </p>
      </div>

      {/* Form */}
      <div className="w-full space-y-6 sm:space-y-8">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 sm:gap-8">
          {/* Customer Information */}
          <Card className="border-gray-200 w-full">
            <CardHeader className="bg-gray-50">
              <CardTitle className="flex items-center gap-2 text-wv-navy stellar-subheading text-base sm:text-lg">
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
                CUSTOMER INFORMATION
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName" className="stellar-body text-sm font-medium">
                    First Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="firstName"
                    placeholder="Enter first name"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange("firstName", e.target.value)}
                    className={`mt-1 ${errors.firstName ? "border-red-500" : ""}`}
                  />
                  {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <Label htmlFor="lastName" className="stellar-body text-sm font-medium">
                    Last Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="lastName"
                    placeholder="Enter last name"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                    className={`mt-1 ${errors.lastName ? "border-red-500" : ""}`}
                  />
                  {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone" className="stellar-body text-sm font-medium flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    Phone <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="phone"
                    placeholder="(555) 123-4567"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    className={`mt-1 ${errors.phone ? "border-red-500" : ""}`}
                  />
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                </div>
                <div>
                  <Label htmlFor="email" className="stellar-body text-sm font-medium flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className={`mt-1 ${errors.email ? "border-red-500" : ""}`}
                  />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="company" className="stellar-body text-sm font-medium flex items-center gap-1">
                  <Building className="w-4 h-4" />
                  Company (Optional)
                </Label>
                <Input
                  id="company"
                  placeholder="Company name"
                  value={formData.company}
                  onChange={(e) => handleInputChange("company", e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="address" className="stellar-body text-sm font-medium flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  Address
                </Label>
                <Input
                  id="address"
                  placeholder="Street address"
                  value={formData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="city" className="stellar-body text-sm font-medium">
                    City
                  </Label>
                  <Input
                    id="city"
                    placeholder="City"
                    value={formData.city}
                    onChange={(e) => handleInputChange("city", e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="state" className="stellar-body text-sm font-medium">
                    State
                  </Label>
                  <Input
                    id="state"
                    placeholder="TX"
                    value={formData.state}
                    onChange={(e) => handleInputChange("state", e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="zipCode" className="stellar-body text-sm font-medium">
                    ZIP Code
                  </Label>
                  <Input
                    id="zipCode"
                    placeholder="12345"
                    value={formData.zipCode}
                    onChange={(e) => handleInputChange("zipCode", e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sales Representative */}
          <Card className="border-gray-200 w-full">
            <CardHeader className="bg-gray-50">
              <CardTitle className="flex items-center gap-2 text-wv-red stellar-subheading text-base sm:text-lg">
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
                SALES REPRESENTATIVE
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="salesRepName" className="stellar-body text-sm font-medium">
                    Sales Rep Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="salesRepName"
                    placeholder="11111"
                    value={formData.salesRepName}
                    onChange={(e) => handleInputChange("salesRepName", e.target.value)}
                    className={`mt-1 ${errors.salesRepName ? "border-red-500" : ""}`}
                  />
                  {errors.salesRepName && <p className="text-red-500 text-xs mt-1">{errors.salesRepName}</p>}
                </div>
                <div>
                  <Label htmlFor="salesRepPhone" className="stellar-body text-sm font-medium flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    Phone
                  </Label>
                  <Input
                    id="salesRepPhone"
                    placeholder="1111111"
                    value={formData.salesRepPhone}
                    onChange={(e) => handleInputChange("salesRepPhone", e.target.value)}
                    className={`mt-1 ${errors.salesRepPhone ? "border-red-500" : ""}`}
                  />
                  {errors.salesRepPhone && <p className="text-red-500 text-xs mt-1">{errors.salesRepPhone}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="salesRepEmail" className="stellar-body text-sm font-medium flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  Email
                </Label>
                <Input
                  id="salesRepEmail"
                  type="email"
                  placeholder="josedarl12345@gmail.com"
                  value={formData.salesRepEmail}
                  onChange={(e) => handleInputChange("salesRepEmail", e.target.value)}
                  className={`mt-1 ${errors.salesRepEmail ? "border-red-500" : ""}`}
                />
                {errors.salesRepEmail && <p className="text-red-500 text-xs mt-1">{errors.salesRepEmail}</p>}
              </div>

              {/* Sales Rep Tips */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="stellar-subheading text-sm font-medium text-blue-900 mb-2">SALES REP TIPS:</h4>
                <ul className="text-sm text-blue-800 space-y-1 stellar-body">
                  <li>• Your info will appear on the final quote</li>
                  <li>• Customer will receive your contact details</li>
                  <li>• This helps with follow up and support</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Continue Button */}
        <div className="flex justify-center pt-4 sm:pt-6">
          <Button
            onClick={handleContinue}
            disabled={!isFormValid}
            className={`w-full sm:w-auto px-6 sm:px-8 py-3 text-base sm:text-lg stellar-button transition-colors duration-200 ${
              isFormValid ? "bg-black hover:bg-gray-800 text-white" : "bg-gray-400 text-gray-600 cursor-not-allowed"
            }`}
          >
            CONTINUE TO PRODUCT SELECTION →
          </Button>
        </div>
      </div>
    </div>
  )
}
