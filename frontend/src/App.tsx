import { BrowserRouter, Routes, Route } from 'react-router-dom'
import SyncList from './pages/SyncList'
import SyncTimeline from './pages/SyncTimeline'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <header className="app-header">
          <h1>Airbyte Infrastructure Dashboard</h1>
          <p>Complete infrastructure timeline for every sync</p>
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<SyncList />} />
            <Route path="/sync/:syncId" element={<SyncTimeline />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
