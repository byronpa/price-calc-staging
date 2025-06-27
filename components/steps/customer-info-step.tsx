"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useQuote } from "@/context/quote-context"

export function CustomerInfoStep() {
  const { state, dispatch } = useQuote()
  const [formData, setFormData] = useState({
    firstName: state.customer.firstName || "",
    lastName: state.customer.lastName || "",
    company: state.customer.company || "",
    address: state.customer.address || "",
    city: state.customer.city || "",
    state: state.customer.state || "",
    zip: state.customer.zip || "",
    phone: state.customer.phone || "",
    email: state.customer.email || "",
  })

  const [salesRepData, setSalesRepData] = useState({
    name: state.salesRep.name || "",
    phone: state.salesRep.phone || "",
    email: state.salesRep.email || "",
  })

  const handleNext = () => {
    dispatch({ type: "SET_CUSTOMER", payload: formData })
    dispatch({ type: "SET_SALES_REP", payload: salesRepData })
    dispatch({ type: "SET_STEP", payload: 1 }) // Go to Product Type step
  }

  const isValid = formData.firstName && formData.lastName && formData.phone && salesRepData.name

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Customer Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="first-name">First Name *</Label>
              <Input
                id="first-name"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="Enter first name"
              />
            </div>
            <div>
              <Label htmlFor="last-name">Last Name *</Label>
              <Input
                id="last-name"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="Enter last name"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone">Phone *</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Enter phone number"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Enter email address"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="company">Company (Optional)</Label>
            <Input
              id="company"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              placeholder="Enter company name"
            />
          </div>

          <div>
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Enter address"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="Enter city"
              />
            </div>
            <div>
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                placeholder="Enter state"
              />
            </div>
            <div>
              <Label htmlFor="zip">ZIP Code</Label>
              <Input
                id="zip"
                value={formData.zip}
                onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
                placeholder="Enter ZIP code"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sales Representative</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="sales-name">Sales Rep Name *</Label>
              <Input
                id="sales-name"
                value={salesRepData.name}
                onChange={(e) => setSalesRepData({ ...salesRepData, name: e.target.value })}
                placeholder="Enter sales rep name"
              />
            </div>
            <div>
              <Label htmlFor="sales-phone">Sales Rep Phone</Label>
              <Input
                id="sales-phone"
                value={salesRepData.phone}
                onChange={(e) => setSalesRepData({ ...salesRepData, phone: e.target.value })}
                placeholder="Enter sales rep phone"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="sales-email">Sales Rep Email</Label>
            <Input
              id="sales-email"
              type="email"
              value={salesRepData.email}
              onChange={(e) => setSalesRepData({ ...salesRepData, email: e.target.value })}
              placeholder="Enter sales rep email"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleNext} disabled={!isValid}>
          Start Quote
        </Button>
      </div>
    </div>
  )
}
