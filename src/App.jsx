import { useCallback, useState } from 'react'
import Boot from './components/Boot.jsx'
import Progress from './components/Progress.jsx'
import Header from './components/Header.jsx'
import Rail from './components/Rail.jsx'
import Cursor from './components/Cursor.jsx'
import Hero from './components/Hero.jsx'
import Work from './components/Work.jsx'
import Stack from './components/Stack.jsx'
import Writing from './components/Writing.jsx'
import Maker from './components/Maker.jsx'
import Faq from './components/Faq.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import useReveal from './hooks/useReveal.js'

export default function App() {
  useReveal()
  // bumps when the boot sequence says "start cycling the name" (consumed by Hero in step 3)
  const [nameRun, setNameRun] = useState(0)
  const startName = useCallback(() => setNameRun((n) => n + 1), [])

  return (
    <>
      <Boot onStartName={startName} />
      <Progress />
      <Header />
      <Rail />
      <main>
        <Hero nameRun={nameRun} />
        <Maker />
        <Work />
        <Stack />
        <Writing />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <Cursor />
    </>
  )
}
