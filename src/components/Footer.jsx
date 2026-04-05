import React from 'react'

export default function Footer() {
  return (
    <footer className="bg-[#050505] w-full border-t border-white/5 font-['Inter'] text-sm tracking-wide">
      <div className="flex flex-col md:flex-row justify-between items-center px-12 py-12 w-full max-w-[1440px] mx-auto">
        <div className="flex items-center gap-4 text-[#99f7ff] font-black uppercase mb-8 md:mb-0 text-xl tracking-tighter">
          <img src="/qore.png" alt="Qore" className="w-10 h-10 object-contain" />
          <span>Qore Protocol</span>
        </div>
        <div className="flex flex-wrap justify-center gap-8 md:gap-12 mb-8 md:mb-0">
          <a className="text-white/40 hover:text-white transition-colors" href="#">Whitepaper</a>
          <a className="text-white/40 hover:text-white transition-colors" href="#">GitHub</a>
          <a className="text-white/40 hover:text-white transition-colors" href="#">Status</a>
          <a className="text-white/40 hover:text-white transition-colors" href="#">Privacy</a>
          <a className="text-white/40 hover:text-white transition-colors" href="#">License</a>
        </div>
        <div className="text-white/40 text-center md:text-right">
          © 2024 Qore Protocol. Kinetic Ether Systems.
        </div>
      </div>
    </footer>
  )
}
