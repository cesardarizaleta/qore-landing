import React from 'react'
import TopNav from './components/TopNav'
import Hero from './components/Hero'
import Features from './components/Features'
import CodeShowcase from './components/CodeShowcase'
import Architecture from './components/Architecture'
import Deployment from './components/Deployment'
import Footer from './components/Footer'

export default function App() {
  return (
    <>
      <TopNav />
      <Hero />
      <Features />
      <CodeShowcase />
      <Architecture />
      <Deployment />
      <Footer />
    </>
  )
}
