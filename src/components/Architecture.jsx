import React from 'react'

export default function Architecture() {
  return (
    <section className="py-32 px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-24">
          <h2 className="font-headline text-5xl font-bold mb-6">INTERNAL <span className="text-primary italic">MORPHOLOGY</span></h2>
          <p className="text-on-surface-variant max-w-2xl mx-auto">A seamless orchestration of four critical layers, working in perfect unison to deliver sub-millisecond response times.</p>
        </div>
        <div className="relative py-20 px-8 bg-surface-container rounded-3xl border border-white/5 overflow-hidden">
          <div className="flex flex-col md:flex-row justify-between items-center relative z-10 gap-12">
            <div className="flex flex-col items-center gap-6 group">
              <div className="w-32 h-32 rounded-2xl bg-surface-container-low flex items-center justify-center border border-primary/20 group-hover:bg-primary/5 transition-colors">
                <img alt="Node.js" className="w-16 h-16 grayscale hover:grayscale-0 transition-all" data-alt="official node.js green logo icon on a dark background" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBmLptpYHibNEOXi-GDBi7ekxkVhmWHax9_5QnTUOFLnJ-SGBTzbA66blz16EHxmwAplhnNRi73HpQhW3XBQWoHWJzD-uLAI75mA4Yhnr3bpULzEzgLVkaarXj8esijFsq6_cKJIJb3_bw83aWA07G5xwKTp0ZPVE-0Jm-UiBiRSE9hY4iCqR5aZrpJmKEY0_YnDiR_xmggzHeYGWEAJC73R5S6-3a7UkXPOL7_LsnKLsvPiJ7S9X3EKFjDo5rPja6H8MtN1SApgHvm" />
              </div>
              <div className="text-center">
                <h4 className="font-headline font-bold text-xl">Node.js</h4>
                <p className="text-on-surface-variant text-sm font-mono">User Space</p>
              </div>
            </div>
            <div className="hidden md:block flex-1 h-px bg-gradient-to-r from-primary/0 via-primary to-primary/0"></div>
            <div className="flex flex-col items-center gap-6 group">
              <div className="w-40 h-40 rounded-full bg-surface-container-low flex items-center justify-center border border-primary/20 relative">
                <div className="absolute inset-0 rounded-full border border-primary/40 animate-ping opacity-20"></div>
                <span className="font-mono text-primary font-bold">N-API</span>
              </div>
              <div className="text-center">
                <h4 className="font-headline font-bold text-xl">NAPI-RS Bridge</h4>
                <p className="text-on-surface-variant text-sm font-mono">Interop Layer</p>
              </div>
            </div>
            <div className="hidden md:block flex-1 h-px bg-gradient-to-r from-primary/0 via-primary to-primary/0"></div>
            <div className="flex flex-col items-center gap-6 group">
              <div className="w-32 h-32 rounded-2xl bg-primary flex items-center justify-center shadow-[0_0_40px_rgba(153,247,255,0.3)]">
                <span className="material-symbols-outlined text-on-primary text-5xl" data-weight="fill">settings_input_component</span>
              </div>
              <div className="text-center">
                <h4 className="font-headline font-bold text-xl">Rust (quiche)</h4>
                <p className="text-on-surface-variant text-sm font-mono">Protocol Core</p>
              </div>
            </div>
            <div className="hidden md:block flex-1 h-px bg-gradient-to-r from-primary/0 via-primary to-primary/0"></div>
            <div className="flex flex-col items-center gap-6 group">
              <div className="w-32 h-32 rounded-2xl bg-surface-container-low flex items-center justify-center border border-primary/20">
                <span className="material-symbols-outlined text-primary text-5xl">hub</span>
              </div>
              <div className="text-center">
                <h4 className="font-headline font-bold text-xl">UDP Sockets</h4>
                <p className="text-on-surface-variant text-sm font-mono">Kernel Space</p>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] -mr-64 -mt-64"></div>
        </div>
      </div>
    </section>
  )
}
