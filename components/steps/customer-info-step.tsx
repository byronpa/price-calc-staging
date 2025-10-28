"use client";

import { useState, useEffect } from "react";
import { useQuote } from "@/context/quote-context";
import { useAuth } from "@/context/auth-context";
import { isRepsManager } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User, Building2, Pencil } from "lucide-react";
import Link from "next/link";

const US_STATES = [
  "AL",
  "AK",
  "AZ",
  "AR",
  "CA",
  "CO",
  "CT",
  "DE",
  "FL",
  "GA",
  "HI",
  "ID",
  "IL",
  "IN",
  "IA",
  "KS",
  "KY",
  "LA",
  "ME",
  "MD",
  "MA",
  "MI",
  "MN",
  "MS",
  "MO",
  "MT",
  "NE",
  "NV",
  "NH",
  "NJ",
  "NM",
  "NY",
  "NC",
  "ND",
  "OH",
  "OK",
  "OR",
  "PA",
  "RI",
  "SC",
  "SD",
  "TN",
  "TX",
  "UT",
  "VT",
  "VA",
  "WA",
  "WV",
  "WI",
  "WY",
];

type ApiRep = { id: string; name: string; email: string; phone?: string; active: boolean };

export function CustomerInfoStep() {
  const { state, dispatch } = useQuote();
  const { user } = useAuth();
  const [customerEmailError, setCustomerEmailError] = useState("");
  const [salesRepEmailError, setSalesRepEmailError] = useState("");
  const [reps, setReps] = useState<ApiRep[]>([]);
  const [isLoadingReps, setIsLoadingReps] = useState(false);
  const isManager = isRepsManager(user?.email);

  // Pre-populate customer state to "TX" once on mount
  useEffect(() => {
    if (!state.customer.state) {
      dispatch({
        type: "SET_CUSTOMER",
        payload: { state: "TX" },
      });
    }
  }, [state.customer.state, dispatch]);

  // Load reps from API
  useEffect(() => {
    const load = async () => {
      setIsLoadingReps(true);
      try {
        const res = await fetch("/api/reps", { cache: "no-store" });
        const data = await res.json();
        if (res.ok) {
          setReps(Array.isArray(data.reps) ? data.reps : []);
        } else {
          setReps([]);
        }
      } catch {
        setReps([]);
      } finally {
        setIsLoadingReps(false);
      }
    };
    load();
  }, []);

  // Email validation function
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleCustomerChange = (field: string, value: string) => {
    dispatch({
      type: "SET_CUSTOMER",
      payload: { [field]: value },
    });

    // Validate email in real-time
    if (field === "email") {
      if (value && !validateEmail(value)) {
        setCustomerEmailError("Please enter a valid email address");
      } else {
        setCustomerEmailError("");
      }
    }
  };

  const handleSalesRepChange = (field: string, value: string) => {
    dispatch({
      type: "SET_SALES_REP",
      payload: { [field]: value },
    });

    // Validate email in real-time
    if (field === "email") {
      if (value && !validateEmail(value)) {
        setSalesRepEmailError("Please enter a valid email address");
      } else {
        setSalesRepEmailError("");
      }
    }
  };

  const handleSalesRepSelect = (repName: string) => {
    const selectedRep = reps.find((rep) => rep.name === repName);
    if (selectedRep) {
      dispatch({
        type: "SET_SALES_REP",
        payload: selectedRep,
      });
      setSalesRepEmailError(""); // Clear any email errors when selecting a preset rep
    }
  };

  const handleNext = () => {
    // Double-check validation before proceeding
    if (canProceed) {
      dispatch({
        type: "SET_STEP",
        payload: 1, // Go to product type step
      });
    }
  };

  // Check if all required fields are filled and emails are valid
  const canProceed =
    (state.customer.firstName?.trim() || "") !== "" &&
    (state.customer.lastName?.trim() || "") !== "" &&
    (state.customer.address?.trim() || "") !== "" &&
    (state.customer.city?.trim() || "") !== "" &&
    (state.customer.state || "") !== "" &&
    (state.customer.zip?.trim() || "") !== "" &&
    (state.customer.phone?.trim() || "") !== "" &&
    (state.customer.email?.trim() || "") !== "" &&
    (state.salesRep.name?.trim() || "") !== "" &&
    (state.salesRep.phone?.trim() || "") !== "" &&
    (state.salesRep.email?.trim() || "") !== "" &&
    !customerEmailError &&
    !salesRepEmailError &&
    validateEmail(state.customer.email?.trim() || "") &&
    validateEmail(state.salesRep.email?.trim() || "");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2">
          <User className="w-6 h-6 text-wv-red" />
          <h2 className="stellar-heading text-2xl text-wv-navy">
            Customer & Sales Rep Information
          </h2>
        </div>
        <p className="stellar-body text-wv-gray">
          Enter customer details and select sales representative
        </p>
      </div>

      {/* Customer Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="w-5 h-5" />
            <span>Customer Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name *</Label>
              <Input
                id="firstName"
                value={state.customer.firstName || ""}
                onChange={(e) =>
                  handleCustomerChange("firstName", e.target.value)
                }
                placeholder="Enter first name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name *</Label>
              <Input
                id="lastName"
                value={state.customer.lastName || ""}
                onChange={(e) =>
                  handleCustomerChange("lastName", e.target.value)
                }
                placeholder="Enter last name"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="company">Company (Optional)</Label>
            <Input
              id="company"
              value={state.customer.company || ""}
              onChange={(e) => handleCustomerChange("company", e.target.value)}
              placeholder="Enter company name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Input
              id="address"
              value={state.customer.address || ""}
              onChange={(e) => handleCustomerChange("address", e.target.value)}
              placeholder="Enter street address"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                value={state.customer.city || ""}
                onChange={(e) => handleCustomerChange("city", e.target.value)}
                placeholder="Enter city"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State *</Label>
              <Select
                value={state.customer.state || "TX"}
                onValueChange={(value) => handleCustomerChange("state", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {US_STATES.map((state) => (
                    <SelectItem key={state} value={state}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="zip">ZIP Code *</Label>
              <Input
                id="zip"
                value={state.customer.zip || ""}
                onChange={(e) => handleCustomerChange("zip", e.target.value)}
                placeholder="Enter ZIP code"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone *</Label>
              <Input
                id="phone"
                value={state.customer.phone || ""}
                onChange={(e) => handleCustomerChange("phone", e.target.value)}
                placeholder="Enter phone number"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={state.customer.email || ""}
                onChange={(e) => handleCustomerChange("email", e.target.value)}
                placeholder="Enter email address"
                className={customerEmailError ? "border-red-500" : ""}
                required
              />
              {customerEmailError && (
                <p className="text-sm text-red-500">{customerEmailError}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sales Representative */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="w-5 h-5" />
              <span>Sales Representative</span>
            </CardTitle>
            {isManager && (
              <Button variant="outline" size="sm" asChild>
                <Link href="/reps">
                  <Pencil className="w-4 h-4 mr-1" /> Edit Reps
                </Link>
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Select Sales Rep</Label>
            <Select
              value={state.salesRep.name || ""}
              onValueChange={handleSalesRepSelect}
              disabled={isLoadingReps}
            >
              <SelectTrigger>
                <SelectValue placeholder={isLoadingReps ? "Loading reps..." : "Select a sales representative"} />
              </SelectTrigger>
              <SelectContent>
                {reps.map((rep) => (
                  <SelectItem key={rep.id} value={rep.name}>
                    {rep.name}{rep.phone ? ` - ${rep.phone}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="repName">Name *</Label>
              <Input
                id="repName"
                value={state.salesRep.name || ""}
                onChange={(e) => handleSalesRepChange("name", e.target.value)}
                placeholder="Enter rep name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="repPhone">Phone *</Label>
              <Input
                id="repPhone"
                value={state.salesRep.phone || ""}
                onChange={(e) => handleSalesRepChange("phone", e.target.value)}
                placeholder="Enter phone number"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="repEmail">Email *</Label>
              <Input
                id="repEmail"
                type="email"
                value={state.salesRep.email || ""}
                onChange={(e) => handleSalesRepChange("email", e.target.value)}
                placeholder="Enter email address"
                className={salesRepEmailError ? "border-red-500" : ""}
                required
              />
              {salesRepEmailError && (
                <p className="text-sm text-red-500">{salesRepEmailError}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-end pt-6">
        <Button
          onClick={handleNext}
          disabled={!canProceed}
          className="stellar-button-primary"
        >
          Next
        </Button>
      </div>
    </div>
  );
}
