import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './SyncList.css'

interface Sync {
  sync_id: string
  job_id: string
  connection_name: string
  started_at: string
  status: string
}

function SyncList() {
  const [syncs, setSyncs] = useState<Sync[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/syncs')
      .then(res => res.json())
      .then(data => {
        setSyncs(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Failed to load syncs:', err)
        setLoading(false)
      })
  }, [])

  if (loading) return <div className="loading">Loading syncs...</div>

  return (
    <div className="sync-list">
      <h2>Recent Syncs</h2>
      <div className="syncs-grid">
        {syncs.map(sync => (
          <div
            key={sync.sync_id}
            className="sync-card"
            onClick={() => navigate(`/sync/${sync.sync_id}`)}
          >
            <div className="sync-header">
              <h3>{sync.connection_name}</h3>
              <span className={`status ${sync.status}`}>{sync.status}</span>
            </div>
            <div className="sync-details">
              <p><strong>Sync ID:</strong> {sync.sync_id}</p>
              <p><strong>Job ID:</strong> {sync.job_id}</p>
              <p><strong>Started:</strong> {new Date(sync.started_at).toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default SyncList
