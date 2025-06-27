"use client"

import { WolfValleyQuoteProvider } from "@/context/wolf-valley-quote-context"
import { WolfValleyCalculator } from "./wolf-valley-calculator"

// This component is designed to be embedded in WordPress
export function EmbeddableCalculator() {
  return (
    <div className="wolf-valley-calculator-embed">
      <WolfValleyQuoteProvider>
        <WolfValleyCalculator />
      </WolfValleyQuoteProvider>

      <style jsx global>{`
        .wolf-valley-calculator-embed {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          line-height: 1.6;
        }
        
        .wolf-valley-calculator-embed * {
          box-sizing: border-box;
        }
        
        /* Ensure the calculator doesn't conflict with WordPress styles */
        .wolf-valley-calculator-embed .card {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        
        .wolf-valley-calculator-embed .button {
          background: #2563eb;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
        }
        
        .wolf-valley-calculator-embed .button:hover {
          background: #1d4ed8;
        }
        
        .wolf-valley-calculator-embed .button:disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  )
}
