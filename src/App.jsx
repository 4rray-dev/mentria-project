import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import StyleGuide from './pages/StyleGuide.jsx'

function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-5xl font-extrabold">
        <span className="highlight">MENTRIA</span>
      </h1>
      <Link to="/styleguide" className="link">
        Stil rehberine git
      </Link>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/styleguide" element={<StyleGuide />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
