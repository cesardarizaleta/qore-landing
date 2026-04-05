import React from 'react'

export default function TopNav() {
  return (
    <nav className="fixed top-0 w-full z-50 bg-[#0e0e0e]/70 backdrop-blur-xl shadow-[0_0_20px_rgba(153,247,255,0.04)]">
      <div className="flex justify-between items-center px-8 py-4 max-w-[1440px] mx-auto">
        <div className="text-2xl font-bold tracking-tighter text-[#99f7ff] uppercase font-['Space_Grotesk'] flex items-center gap-3">
          <img src="/qore.png" alt="Qore" className="w-8 h-8 object-contain" />
          <span>Qore</span>
        </div>
        <div className="hidden md:flex items-center gap-10 font-['Space_Grotesk'] tracking-tight">
          <a className="text-white/60 font-medium hover:text-[#99f7ff] transition-all duration-300" href="#">Network</a>
          <a className="text-white/60 font-medium hover:text-[#99f7ff] transition-all duration-300" href="#">Validators</a>
          <a className="text-white/60 font-medium hover:text-[#99f7ff] transition-all duration-300" href="#">Developers</a>
          <a className="text-white/60 font-medium hover:text-[#99f7ff] transition-all duration-300" href="#">Governance</a>
        </div>
        <div className="flex items-center gap-6 font-['Space_Grotesk']">
          <button className="text-white/60 font-medium hover:text-white transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">terminal</span>
            Docs
          </button>
          <button className="bg-[#99f7ff] text-[#005f64] px-6 py-2 rounded-full font-bold scale-95 active:opacity-80 transition-transform hover:shadow-[0_0_20px_rgba(153,247,255,0.4)]">
            Launch App
          </button>
        </div>
      </div>
    </nav>
  )
}
