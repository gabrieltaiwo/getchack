import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "ESM Super-Admin Console",
  description: "Secure Core Telemetry & Aggregator Registries",
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="brutalist-font brutalist-bg min-h-screen" suppressHydrationWarning>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700;800&display=swap');
        
        .brutalist-font {
          font-family: 'JetBrains Mono', monospace;
        }

        .brutalist-bg {
          min-height: 100vh;
          background-color: #ffffff;
          background-image: 
            linear-gradient(#f1f1f1 1px, transparent 1px),
            linear-gradient(90deg, #f1f1f1 1px, transparent 1px);
          background-size: 32px 32px;
          display: flex;
          flex-direction: column;
          position: relative;
        }

        .brutalist-border {
          border: 1px solid #000000;
        }

        .brutalist-shadow {
          box-shadow: 4px 4px 0px #000000;
        }

        .brutalist-shadow-sm {
          box-shadow: 2px 2px 0px #000000;
        }

        .brutalist-input {
          width: 100%;
          background: #ffffff;
          border: 1px solid #000000;
          border-radius: 0px;
          padding: 14px 16px;
          font-size: 14px;
          font-weight: 700;
          color: #000000;
          outline: none;
          transition: transform 0.1s, box-shadow 0.1s, border-color 0.2s;
        }

        .brutalist-input:focus {
          border-color: #FF4F00;
          transform: translate(-2px, -2px);
          box-shadow: 2px 2px 0px #FF4F00;
        }

        .brutalist-btn {
          width: 100%;
          padding: 16px;
          background: #000000;
          color: #ffffff;
          border: 1px solid #000000;
          border-radius: 0px;
          font-size: 14px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          cursor: pointer;
          transition: transform 0.1s, box-shadow 0.1s, background-color 0.2s, color 0.2s;
        }

        .brutalist-btn:hover:not(:disabled) {
          background-color: #FF4F00;
          color: #ffffff;
          transform: translate(-2px, -2px);
          box-shadow: 2px 2px 0px #000000;
        }

        .brutalist-btn:active:not(:disabled) {
          transform: translate(1px, 1px);
          box-shadow: 0px 0px 0px #000000;
        }

        .brutalist-btn:disabled {
          background-color: #e5e5e5;
          color: #a3a3a3;
          border-color: #a3a3a3;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .terminal-block {
          background: #ffffff;
          border: 1px solid #000000;
          border-radius: 0px;
        }

        .bracket-label::before { content: "[ "; color: #FF4F00; font-weight: 800; }
        .bracket-label::after { content: " ]"; color: #FF4F00; font-weight: 800; }
      `}</style>
      {children}
    </main>
  )
}
