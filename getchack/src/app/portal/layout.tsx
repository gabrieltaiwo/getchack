import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "ESM - Estate Portal",
  description: "Nordic Organic Modernism Management Node",
}

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="nordic-font nordic-bg min-h-screen relative overflow-hidden" suppressHydrationWarning>
      {/* Background Architectural Vector Lines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] select-none z-0">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#166534" strokeWidth="1.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          <circle cx="90%" cy="20%" r="250" fill="none" stroke="#166534" strokeWidth="2" />
          <circle cx="10%" cy="80%" r="400" fill="none" stroke="#166534" strokeWidth="2.5" />
          <line x1="0" y1="30%" x2="100%" y2="70%" stroke="#166534" strokeWidth="2" strokeDasharray="10 15" />
        </svg>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap');
        
        .nordic-font {
          font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
        }
        
        .serif-font {
          font-family: 'Playfair Display', Georgia, serif;
        }

        .nordic-bg {
          min-height: 100vh;
          background-color: #f9f6f0;
          color: #2d312e;
        }

        .nordic-border {
          border: 1px solid #e7e3d4;
        }

        .nordic-card {
          background: #ffffff;
          border: 1px solid #e7e3d4;
          border-radius: 12px;
          box-shadow: 0 4px 20px -4px rgba(115, 102, 85, 0.04);
        }

        .nordic-input {
          width: 100%;
          background: #ffffff;
          border: 1px solid #dcd7c9;
          border-radius: 8px;
          padding: 12px 16px;
          font-size: 14px;
          color: #2d312e;
          outline: none;
          transition: all 0.2s ease-in-out;
        }

        .nordic-input:focus {
          border-color: #166534;
          box-shadow: 0 0 0 3px rgba(22, 101, 52, 0.08);
        }

        .nordic-btn {
          width: 100%;
          padding: 12px 20px;
          background: #166534;
          color: #ffffff;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .nordic-btn:hover:not(:disabled) {
          background: #14532d;
          transform: translateY(-0.5px);
        }

        .nordic-btn:active:not(:disabled) {
          transform: translateY(0.5px);
        }

        .nordic-btn:disabled {
          background: #a3b899;
          cursor: not-allowed;
        }

        .nordic-btn-sec {
          width: 100%;
          padding: 12px 20px;
          background: #ffffff;
          color: #166534;
          border: 1px solid #166534;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .nordic-btn-sec:hover:not(:disabled) {
          background: #f0fdf4;
        }

        .nordic-btn-sec:active:not(:disabled) {
          transform: translateY(0.5px);
        }

        .nordic-btn-sec:disabled {
          border-color: #a3b899;
          color: #a3b899;
          cursor: not-allowed;
        }

        .nordic-pill {
          display: inline-flex;
          align-items: center;
          padding: 4px 12px;
          border-radius: 9999px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }
        
        .nordic-pill-success {
          background-color: #ecfdf5;
          color: #065f46;
          border: 1px solid #d1fae5;
        }
        
        .nordic-pill-warning {
          background-color: #fffbeb;
          color: #92400e;
          border: 1px solid #fef3c7;
        }
        
        .nordic-pill-error {
          background-color: #fef2f2;
          color: #991b1b;
          border: 1px solid #fee2e2;
        }

        .nordic-pill-neutral {
          background-color: #f5f5f4;
          color: #44403c;
          border: 1px solid #e7e5e4;
        }
      `}</style>
      <div className="relative z-10 w-full min-h-screen">
        {children}
      </div>
    </main>
  )
}
