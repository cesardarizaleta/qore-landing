import React from 'react'

export default function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-32 overflow-hidden px-6">
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[1228px] radial-pulse opacity-50"></div>
        <div className="absolute top-0 left-0 w-full h-full opacity-20" data-alt="abstract architectural grid with glowing cyan fiber optic lines flowing towards a vanishing point in deep space">
          <div className="w-full h-full bg-[linear-gradient(rgba(153,247,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(153,247,255,0.05)_1px,transparent_1px)] bg-[size:100px_100px]"></div>
        </div>
      </div>
      <div className="relative z-10 max-w-6xl w-full text-center">
        <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary font-mono text-xs mb-8 tracking-widest uppercase border border-primary/20">
          Protocol v1.0.0 Stable
        </span>
        <h1 className="font-headline font-bold text-7xl md:text-[9rem] leading-[0.9] tracking-tighter mb-12 text-white text-glow">
          QORE PROTOCOL
        </h1>
        <p className="font-body text-xl md:text-2xl text-on-surface-variant max-w-3xl mx-auto mb-16 leading-relaxed">
          The high-performance network stack bridging <span className="text-primary">Node.js</span> through <span className="text-primary">Rust</span>. Native QUIC implementation with zero-copy architecture.
        </p>
        <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
          <button className="bg-primary text-on-primary px-10 py-5 rounded-full font-bold text-lg hover:scale-105 transition-transform hover:shadow-[0_0_40px_rgba(153,247,255,0.3)] min-w-[220px]">
            Get Started
          </button>
          <button className="border border-outline-variant hover:bg-surface-container-high text-white px-10 py-5 rounded-full font-bold text-lg transition-colors min-w-[220px]">
            Read the Docs
          </button>
        </div>
      </div>
      <div className="absolute bottom-12 w-full max-w-5xl px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="text-center md:text-left">
          <div className="text-primary font-headline text-3xl font-bold">1.2M+</div>
          <div className="text-on-surface-variant text-xs font-mono uppercase tracking-widest">Requests/Sec</div>
        </div>
        <div className="text-center md:text-left">
          <div className="text-primary font-headline text-3xl font-bold">0.8ms</div>
          <div className="text-on-surface-variant text-xs font-mono uppercase tracking-widest">P99 Latency</div>
        </div>
        <div className="text-center md:text-left">
          <div className="text-primary font-headline text-3xl font-bold">100%</div>
          <div className="text-on-surface-variant text-xs font-mono uppercase tracking-widest">Type Safe</div>
        </div>
        <div className="text-center md:text-left">
          <div className="text-primary font-headline text-3xl font-bold">0.0ns</div>
          <div className="text-on-surface-variant text-xs font-mono uppercase tracking-widest">Overhead</div>
        </div>
      </div>
    </section>
  )
}
