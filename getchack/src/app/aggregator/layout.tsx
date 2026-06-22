import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "ESM Pro - Aggregator Console",
  description: "Consolidated Multi-Estate Infrastructure Control Node",
}

export default function AggregatorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="swiss-font swiss-bg min-h-screen" suppressHydrationWarning>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap');
        
        .swiss-font {
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
        }
        
        .serif-font {
          font-family: 'Playfair Display', Georgia, serif;
        }

        .swiss-bg {
          min-height: 100vh;
          background-color: #fcfcf9;
          color: #1e293b;
        }

        .swiss-border {
          border: 1px solid #e2e8f0;
        }

        .swiss-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 4px;
        }

        .swiss-input {
          width: 100%;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 4px;
          padding: 12px 16px;
          font-size: 14px;
          color: #0f172a;
          outline: none;
          transition: all 0.2s ease;
        }

        .swiss-input:focus {
          border-color: #0f172a;
          box-shadow: 0 0 0 2px rgba(15, 23, 42, 0.05);
        }

        .swiss-btn {
          width: 100%;
          padding: 14px 16px;
          background: #0f172a;
          color: #ffffff;
          border: none;
          border-radius: 4px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .swiss-btn:hover:not(:disabled) {
          background: #334155;
        }

        .swiss-btn:active:not(:disabled) {
          transform: translateY(1px);
        }

        .swiss-btn:disabled {
          background: #94a3b8;
          cursor: not-allowed;
        }

        .swiss-btn-sec {
          width: 100%;
          padding: 14px 16px;
          background: #ffffff;
          color: #0f172a;
          border: 1px solid #cbd5e1;
          border-radius: 4px;
          font-size: 14px;
          font-weight: 650;
          cursor: pointer;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .swiss-btn-sec:hover:not(:disabled) {
          background: #f8fafc;
          border-color: #0f172a;
        }

        .swiss-btn-sec:active:not(:disabled) {
          transform: translateY(1px);
        }

        .swiss-btn-sec:disabled {
          background: #f1f5f9;
          color: #94a3b8;
          cursor: not-allowed;
        }
      `}</style>
      {children}
    </main>
  )
}
