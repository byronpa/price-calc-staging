"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { HelpCircle, BookOpen, MessageCircleQuestion } from "lucide-react"

export function HelpDialog() {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <HelpCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Help</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-blue-600" />
            Calculator Help & Guide
          </DialogTitle>
          <DialogDescription>
            Learn how to use the quote calculator and find answers to common questions
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="guide" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="guide" className="gap-2">
              <BookOpen className="w-4 h-4" />
              Step-by-Step Guide
            </TabsTrigger>
            <TabsTrigger value="faq" className="gap-2">
              <MessageCircleQuestion className="w-4 h-4" />
              Quick Q&A
            </TabsTrigger>
          </TabsList>

          <TabsContent value="guide" className="space-y-4 mt-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">How to Create a Quote</h3>
              <p className="text-sm text-blue-800">Follow these steps to generate a complete quote for your customer</p>
            </div>

            <div className="space-y-4">
              <div className="border-l-4 border-green-500 pl-4 py-2">
                <h4 className="font-semibold text-lg mb-1">Step 1: Customer Information</h4>
                <p className="text-sm text-gray-600 mb-2">Collect basic customer details and select the product type</p>
                <ul className="text-sm text-gray-700 space-y-1 ml-4 list-disc">
                  <li>Enter customer name, email, and phone number</li>
                  <li>Select the building type (Tiny Homes, Cabin Shells, or Partials)</li>
                  <li>All fields are required to proceed</li>
                </ul>
              </div>

              <div className="border-l-4 border-blue-500 pl-4 py-2">
                <h4 className="font-semibold text-lg mb-1">Step 2: Model Selection</h4>
                <p className="text-sm text-gray-600 mb-2">Choose the specific building model</p>
                <ul className="text-sm text-gray-700 space-y-1 ml-4 list-disc">
                  <li>Available models are filtered based on the product type you selected</li>
                  <li>Each model shows dimensions, square footage, and base price</li>
                  <li>Click on a model card to select it</li>
                </ul>
              </div>

              <div className="border-l-4 border-purple-500 pl-4 py-2">
                <h4 className="font-semibold text-lg mb-1">Step 3: Building Dimensions</h4>
                <p className="text-sm text-gray-600 mb-2">Customize the building size</p>
                <ul className="text-sm text-gray-700 space-y-1 ml-4 list-disc">
                  <li>Default dimensions are pre-filled based on the selected model</li>
                  <li>Adjust width, length, and wall height using the sliders or input fields</li>
                  <li>Pricing updates automatically as you change dimensions</li>
                </ul>
              </div>

              <div className="border-l-4 border-orange-500 pl-4 py-2">
                <h4 className="font-semibold text-lg mb-1">Step 4: Options & Add-ons</h4>
                <p className="text-sm text-gray-600 mb-2">Select additional features and customizations</p>
                <ul className="text-sm text-gray-700 space-y-1 ml-4 list-disc">
                  <li>Browse available options specific to your selected model</li>
                  <li>Toggle options on/off or adjust quantities</li>
                  <li>Options are organized by category for easy navigation</li>
                  <li>Price impact is shown for each option</li>
                </ul>
              </div>

              <div className="border-l-4 border-red-500 pl-4 py-2">
                <h4 className="font-semibold text-lg mb-1">Step 5: Review & Pricing</h4>
                <p className="text-sm text-gray-600 mb-2">Review the complete quote and pricing breakdown</p>
                <ul className="text-sm text-gray-700 space-y-1 ml-4 list-disc">
                  <li>See a detailed breakdown of all costs</li>
                  <li>Review base price, dimension adjustments, and options</li>
                  <li>Certified build percentage is applied if applicable</li>
                </ul>
              </div>

              <div className="border-l-4 border-teal-500 pl-4 py-2">
                <h4 className="font-semibold text-lg mb-1">Step 6: Final Quote</h4>
                <p className="text-sm text-gray-600 mb-2">Generate and send the quote to the customer</p>
                <ul className="text-sm text-gray-700 space-y-1 ml-4 list-disc">
                  <li>Review the complete summary</li>
                  <li>Generate a PDF of the quote</li>
                  <li>Email the quote directly to the customer</li>
                  <li>Submit details to HubSpot for CRM tracking</li>
                </ul>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="faq" className="mt-4">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="faq-1">
                <AccordionTrigger>How do I edit customer information after moving to another step?</AccordionTrigger>
                <AccordionContent>
                  Use the "Back" button at the bottom of each step to return to previous steps. You can also click directly on the progress indicator at the top to jump to a specific step. All your data is saved as you navigate.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="faq-2">
                <AccordionTrigger>What's the difference between Tiny Homes, Cabin Shells, and Partials?</AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2 text-sm">
                    <li><strong>Tiny Homes:</strong> Fully finished residential units with bedrooms, bathrooms, and all amenities. These are move-in ready homes.</li>
                    <li><strong>Cabin Shells:</strong> Basic structure including walls, roof, and floor. Customer finishes the interior to their preferences.</li>
                    <li><strong>Partials:</strong> Partially finished cabins with some interior work completed. A middle ground between shells and finished homes.</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="faq-3">
                <AccordionTrigger>How are dimension changes priced?</AccordionTrigger>
                <AccordionContent>
                  Pricing automatically adjusts based on square footage changes. Each product model has a price per square foot. When you change dimensions, the calculator computes the new square footage and applies the pricing formula. Some models also have certified build percentages that increase the total price.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="faq-4">
                <AccordionTrigger>Can I save a quote and come back to it later?</AccordionTrigger>
                <AccordionContent>
                  Currently, quotes are session-based. We recommend completing the quote in one session and emailing it to yourself or the customer. You can also generate a PDF for your records. For complex quotes, consider taking notes of the configuration.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="faq-5">
                <AccordionTrigger>What happens when I click "Email Quote to Customer"?</AccordionTrigger>
                <AccordionContent>
                  The system generates a professional quote document and sends it directly to the customer's email address (the one you entered in Step 1). The email includes a PDF attachment with all the details: model selection, dimensions, options, pricing breakdown, and company contact information.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="faq-6">
                <AccordionTrigger>What is "Submit to HubSpot" for?</AccordionTrigger>
                <AccordionContent>
                  This integrates the quote data with our HubSpot CRM system. It creates or updates the customer record and logs the quote details for tracking and follow-up. Use this to ensure all customer interactions are recorded in our sales pipeline.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="faq-7">
                <AccordionTrigger>Why are some options grayed out or unavailable?</AccordionTrigger>
                <AccordionContent>
                  Options availability depends on the product model you selected. Each building type (Tiny Homes, Cabin Shells, Partials) has specific options available. If an option appears grayed out, it's not compatible with the current model. The system automatically filters options based on your selections.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="faq-8">
                <AccordionTrigger>How do I handle special requests or custom modifications?</AccordionTrigger>
                <AccordionContent>
                  The calculator handles standard configurations. For special requests, custom modifications, or unique customer needs, generate the base quote first, then contact the production team or use the notes section (if available) to document special requirements. You can manually adjust pricing for custom work outside the calculator.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="faq-9">
                <AccordionTrigger>What if I encounter an error or the calculator isn't working?</AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-1 text-sm">
                    <li>1. Try refreshing the page (you may lose unsaved data)</li>
                    <li>2. Clear your browser cache and cookies</li>
                    <li>3. Try a different browser (Chrome or Firefox recommended)</li>
                    <li>4. Contact IT support if the issue persists</li>
                    <li>5. Log out and log back in to reset your session</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="faq-10">
                <AccordionTrigger>Can customers use this calculator directly?</AccordionTrigger>
                <AccordionContent>
                  No, this is an internal sales tool designed for Wolf Valley Buildings representatives only. It requires authentication to access. Customers should contact you directly for quotes, and you'll use this tool to generate accurate pricing for them.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </TabsContent>
        </Tabs>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-600">
            <strong>Still need help?</strong> Contact support at Connect@Wolfvalleybuildings.com or call (682) 233-3085
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
