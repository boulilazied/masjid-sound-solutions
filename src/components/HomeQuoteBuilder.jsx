import { useEffect, useRef, useState } from 'react'
import SameCompanyNote from './SameCompanyNote'

export default function HomeQuoteBuilder() {
  const frame = useRef(null)
  const [height, setHeight] = useState(1800)
  useEffect(() => {
    const resize = (event) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return
      if (event.data?.type === 'az-home-quote-height' && Number.isFinite(event.data.height)) {
        setHeight(Math.max(600, Math.min(12000, event.data.height)))
      }
    }
    window.addEventListener('message', resize)
    return () => window.removeEventListener('message', resize)
  }, [])
  return (
    <section id='build-your-quote' style={{ scrollMarginTop: 110, padding: '48px 0', background: '#f6f8fa' }} aria-label='Build your home installation quote'>
      <div className='container'>
        <div className='real-eyebrow'>Choose your own upgrades</div>
        <h2>Build your home installation quote.</h2>
        <p>For customers and sales representatives: select equipment, set quantities, and print an itemized estimate. These individual upgrades are quoted separately from the packages above.</p>
        <SameCompanyNote />
        <iframe ref={frame} src='/home-quote/index.html' title='Home installation quote builder' style={{ width: '100%', height, border: '1px solid #d8e4e2', borderRadius: 18, display: 'block', background: '#f6f8fa' }} />
      </div>
    </section>
  )
}
