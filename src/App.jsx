import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './routes/index.jsx'

// Tüm rotalar src/routes/index.jsx içinde (/styleguide dahil)
function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App
