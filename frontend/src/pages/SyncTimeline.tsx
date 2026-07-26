import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import './SyncTimeline.css'

interface SyncInfrastructure {
  metadata: any
  pods: any[]
  resources: any
  timeline: any
  cost: any
}

function SyncTimeline() {
  const { syncId } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState<SyncInfrastructure | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/syncs/${syncId}`)
      .then(res => res.json())
      .then(data => {
        setData(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Failed to load sync:', err)
        setLoading(false)
      })
  }, [syncId])

  if (loading) return <div className="loading">Loading infrastructure timeline...</div>
  if (!data) return <div className="error">Sync not found</div>

  return (
    <div className="sync-timeline">
      <button onClick={() => navigate('/')} className="back-btn">← Back to Syncs</button>

      <h2>{data.metadata.connection_name}</h2>
      <p className="sync-id">Sync ID: {syncId}</p>

      {/* Metadata Section */}
      <section className="timeline-section">
        <h3>📋 Airbyte Metadata</h3>
        <div className="metadata-grid">
          <div className="metadata-item">
            <label>Sync ID</label>
            <value>{data.metadata.sync_id}</value>
          </div>
          <div className="metadata-item">
            <label>Job ID</label>
            <value>{data.metadata.job_id}</value>
          </div>
          <div className="metadata-item">
            <label>Attempt ID</label>
            <value>{data.metadata.attempt_id}</value>
          </div>
          <div className="metadata-item">
            <label>Status</label>
            <value className={`status ${data.metadata.status}`}>{data.metadata.status}</value>
          </div>
        </div>
      </section>

      {/* Kubernetes Resources */}
      <section className="timeline-section">
        <h3>☸️ Kubernetes Resources</h3>
        <div className="pods-grid">
          {data.pods.map((pod, idx) => (
            <div key={idx} className="pod-card">
              <h4>{pod.type.toUpperCase()}</h4>
              <p><strong>Pod:</strong> {pod.name}</p>
              <p><strong>Node:</strong> {pod.node_name}</p>
              <p><strong>Zone:</strong> {pod.zone}</p>
              <p><strong>Instance:</strong> {pod.instance_type}</p>
              <p><strong>Phase:</strong> <span className="phase">{pod.phase}</span></p>
            </div>
          ))}
        </div>
      </section>

      {/* Resource Usage */}
      <section className="timeline-section">
        <h3>📊 Resource Usage</h3>
        <div className="resources-grid">
          <div className="resource-card">
            <h4>CPU</h4>
            <div className="resource-bar">
              <div className="bar-bg">
                <div
                  className="bar-fill cpu"
                  style={{ width: `${(data.resources.cpu_used / data.resources.cpu_requested) * 100}%` }}
                />
              </div>
              <p>{data.resources.cpu_used} / {data.resources.cpu_requested} cores</p>
            </div>
          </div>
          <div className="resource-card">
            <h4>Memory</h4>
            <div className="resource-bar">
              <div className="bar-bg">
                <div
                  className="bar-fill memory"
                  style={{ width: `${(data.resources.memory_peak_gb / data.resources.memory_requested_gb) * 100}%` }}
                />
              </div>
              <p>{data.resources.memory_peak_gb} / {data.resources.memory_requested_gb} GB</p>
            </div>
          </div>
          <div className="resource-card">
            <h4>Network</h4>
            <p className="network-bytes">{(data.resources.network_bytes / (1024 * 1024 * 1024)).toFixed(2)} GB</p>
          </div>
        </div>
      </section>

      {/* Runtime Timeline */}
      <section className="timeline-section">
        <h3>⏱️ Runtime Timeline</h3>
        <div className="timeline-bar">
          <div className="timeline-segment pending" style={{ width: `${(data.timeline.pending_seconds / data.timeline.total_seconds) * 100}%` }}>
            <span>Pending ({data.timeline.pending_seconds}s)</span>
          </div>
          <div className="timeline-segment pulling" style={{ width: `${(data.timeline.image_pull_seconds / data.timeline.total_seconds) * 100}%` }}>
            <span>Image Pull ({data.timeline.image_pull_seconds}s)</span>
          </div>
          <div className="timeline-segment running" style={{ width: `${(data.timeline.running_seconds / data.timeline.total_seconds) * 100}%` }}>
            <span>Running ({data.timeline.running_seconds}s)</span>
          </div>
        </div>
        <p className="total-time">Total: {data.timeline.total_seconds}s ({Math.floor(data.timeline.total_seconds / 60)}m {data.timeline.total_seconds % 60}s)</p>
      </section>

      {/* Cost Estimation */}
      <section className="timeline-section">
        <h3>💰 Cost Estimation</h3>
        <div className="cost-grid">
          <div className="cost-item">
            <label>CPU Seconds</label>
            <value>{data.cost.cpu_seconds.toFixed(2)}</value>
          </div>
          <div className="cost-item">
            <label>Memory GB-Hours</label>
            <value>{data.cost.memory_gb_hours.toFixed(2)}</value>
          </div>
          <div className="cost-item estimated">
            <label>Estimated Cost</label>
            <value>${data.cost.estimated_cost_usd.toFixed(3)}</value>
          </div>
        </div>
      </section>
    </div>
  )
}

export default SyncTimeline
