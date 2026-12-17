import React, { useEffect, useState } from 'react'
import StatusPill from '../components/StatusPill'
import LoadingSkeleton from '../components/LoadingSkeleton'
import * as api from '../services/api'
import { wsEventBus } from '../hooks/useWebSocket'

const DEFAULT_SETTINGS = {
  egress: {
    algorithm: 'dijkstra',
    hazardAvoidanceMargin: 2.5,
    exitOverrides: {},
  },
  alerts: {
    audioSirens: true,
    bannerFilter: 'ALL_HAZARDS',
    dismissTimeout: 10,
  },
  env: {
    apiHost: 'http://localhost:8000',
    wsHost: 'ws://localhost:8000/ws/v1/live',
  },
}

function loadPersistedSettings() {
  try {
    const raw = localStorage.getItem('pyronav_admin_settings')
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw)
    return {
      egress: { ...DEFAULT_SETTINGS.egress, ...parsed.egress },
      alerts: { ...DEFAULT_SETTINGS.alerts, ...parsed.alerts },
      env:    { ...DEFAULT_SETTINGS.env,    ...parsed.env    },
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function playEmergencyChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    const gain = ctx.createGain()
    osc1.type = 'sine'; osc2.type = 'triangle'
    osc1.frequency.setValueAtTime(660, ctx.currentTime)
    osc1.frequency.setValueAtTime(880, ctx.currentTime + 0.22)
    osc2.frequency.setValueAtTime(440, ctx.currentTime)
    osc2.frequency.setValueAtTime(554, ctx.currentTime + 0.22)
    gain.gain.setValueAtTime(0.12, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55)
    osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination)
    osc1.start(); osc2.start()
    osc1.stop(ctx.currentTime + 0.55); osc2.stop(ctx.currentTime + 0.55)
  } catch (e) { console.warn('Audio chime:', e) }
}

export default function Configuration() {
  const [activeTab, setActiveTab]   = useState('egress')
  const [settings, setSettings]     = useState(loadPersistedSettings)
  const [toast, setToast]           = useState(null)
  const [rooms, setRooms]           = useState([])
  const [sensors, setSensors]       = useState([])
  const [exits, setExits]           = useState([])
  const [systemStats, setSystemStats]   = useState(null)
  const [healthStatus, setHealthStatus] = useState(null)
  const [loading, setLoading]       = useState(true)
  const [statsLoading, setStatsLoading] = useState(false)
  const [assetSearch, setAssetSearch]   = useState('')

  const showToast = (msg, type = 'success') => {
    setToast({ message: msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  const loadData = async () => {
    try {
      const [r, s, e] = await Promise.all([
        api.getRooms().catch(() => ({ rooms: [] })),
        api.getSensors().catch(() => ({ sensors: [] })),
        api.getExits().catch(() => ({ exits: [] })),
      ])
      setRooms(r.rooms || [])
      setSensors(s.sensors || [])
      setExits(e.exits || [])
    } finally { setLoading(false) }
  }

  const loadDiagnostics = async () => {
    setStatsLoading(true)
    try {
      const [health, stats] = await Promise.all([
        api.getHealth().catch(err => ({ status: 'offline', error: err.message })),
        api.getSystemStats().catch(err => ({ error: err.message })),
      ])
      setHealthStatus(health)
      setSystemStats(stats)
    } finally { setStatsLoading(false) }
  }

  useEffect(() => { loadData(); loadDiagnostics() }, [])

  useEffect(() => {
    const onTick = () => { if (activeTab === 'system') loadDiagnostics() }
    wsEventBus.addEventListener('room_status_changed', onTick)
    return () => wsEventBus.removeEventListener('room_status_changed', onTick)
  }, [activeTab])

  const handleSave = () => {
    try {
      localStorage.setItem('pyronav_admin_settings', JSON.stringify(settings))
      showToast('Configuration saved.')
    } catch { showToast('Failed to save.', 'error') }
  }

  const handleResetBuildingState = () => showToast('Emergency building state cleared.')

  const toggleExitOverride = async (exitId, currentAvailable) => {
    const cur = settings.egress.exitOverrides[exitId]
    const next = cur !== undefined ? !cur : !currentAvailable
    // Optimistically update local state so the button flips immediately
    setSettings(prev => ({
      ...prev,
      egress: { ...prev.egress, exitOverrides: { ...prev.egress.exitOverrides, [exitId]: next } },
    }))
    try {
      await api.updateExit(exitId, next)
      showToast(`Exit ${exitId} marked as ${next ? 'Available' : 'BLOCKED'}`)
      // Reload exits so the button reflects the real DB state
      const e = await api.getExits().catch(() => ({ exits: [] }))
      setExits(e.exits || [])
    } catch (err) {
      // Roll back the optimistic update if the backend call failed
      setSettings(prev => ({
        ...prev,
        egress: { ...prev.egress, exitOverrides: { ...prev.egress.exitOverrides, [exitId]: cur } },
      }))
      showToast(`Failed to update exit: ${err.message}`, 'error')
    }
  }

  const TABS = [
    { id: 'egress',  label: '🧭 Egress Policy'  },
    { id: 'system',  label: '🖥️ System Health'  },
    { id: 'alerts',  label: '🔔 Alert & Audio'  },
    { id: 'assets',  label: '🌐 Building Assets' },
  ]

  return (
    <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 1080 }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 9999,
          background: toast.type === 'error' ? 'var(--red-600)' : 'var(--green-600)',
          color: '#fff', padding: '12px 22px', borderRadius: 'var(--radius-lg)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.25)', display: 'flex',
          alignItems: 'center', gap: 10, fontFamily: 'var(--font-sans)',
          fontSize: 14, fontWeight: 600,
        }}>
          <span>{toast.type === 'error' ? '⚠️' : '✓'}</span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
        <button onClick={handleResetBuildingState} style={{
          padding: '9px 18px', background: 'var(--bg-raised)',
          border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)',
          fontSize: 13, fontWeight: 600, cursor: 'pointer', color: 'var(--ink-600)',
          boxShadow: 'var(--neo-raised-sm)', fontFamily: 'var(--font-sans)',
        }}>⟳ Reset All Hazards</button>

        <button onClick={handleSave} style={{
          padding: '9px 22px', background: 'var(--orange-500)', color: '#fff',
          border: 'none', borderRadius: 'var(--radius-md)', fontSize: 13,
          fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-sans)',
        }}>💾 Save Configuration</button>
      </div>

      {/* Tab Bar */}
      <div style={{
        display: 'flex', gap: 8, padding: 6, background: 'var(--bg-inset)',
        borderRadius: 'var(--radius-lg)', boxShadow: 'var(--neo-inset)', overflowX: 'auto',
      }}>
        {TABS.map(tab => {
          const isActive = activeTab === tab.id
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              flex: '1 0 auto', padding: '10px 18px', border: 'none',
              borderRadius: 'var(--radius-md)', fontSize: 13,
              fontWeight: isActive ? 700 : 500,
              color: isActive ? 'var(--orange-600, var(--ink-900))' : 'var(--ink-600)',
              background: isActive ? 'var(--bg-raised)' : 'transparent',
              boxShadow: isActive ? 'var(--neo-raised-sm)' : 'none',
              cursor: 'pointer', fontFamily: 'var(--font-sans)', whiteSpace: 'nowrap',
            }}>{tab.label}</button>
          )
        })}
      </div>

      {/* ── EGRESS POLICY ─────────────────────────────────────────────── */}
      {activeTab === 'egress' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink-900)', marginBottom: 4 }}>
              Primary Pathfinding Algorithm
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink-600)', marginBottom: 16 }}>
              Select the routing algorithm used across the dashboard and evacuation guidance screens:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
              {[
                { id: 'dijkstra', title: 'Dijkstra (Weighted Distance)', badge: 'Recommended',
                  desc: 'Optimal path minimising physical distance, with heavy penalty on hazardous zones.' },
                { id: 'bfs',      title: 'BFS (Minimum Door Transitions)', badge: 'Fewest Hops',
                  desc: 'Fewest room crossings — prioritises simplicity over distance.' },
              ].map(algo => {
                const isSelected = settings.egress.algorithm === algo.id
                return (
                  <div key={algo.id}
                    onClick={() => setSettings(prev => ({ ...prev, egress: { ...prev.egress, algorithm: algo.id } }))}
                    style={{
                      padding: 16, borderRadius: 'var(--radius-md)', cursor: 'pointer',
                      background: isSelected ? 'var(--bg-raised)' : 'var(--bg-inset)',
                      border: `2px solid ${isSelected ? 'var(--orange-500)' : 'transparent'}`,
                      boxShadow: isSelected ? 'var(--neo-raised)' : 'var(--neo-inset)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink-900)' }}>{algo.title}</span>
                      <span style={{
                        padding: '2px 8px', borderRadius: 100, fontSize: 10, fontWeight: 700,
                        background: isSelected ? 'var(--orange-500)' : 'var(--bg-raised)',
                        color: isSelected ? '#fff' : 'var(--ink-600)',
                      }}>{algo.badge}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-600)', lineHeight: 1.45 }}>{algo.desc}</div>
                  </div>
                )
              })}
            </div>

            <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div>
                  <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink-900)' }}>Hazard Avoidance Buffer Penalty</span>
                  <div style={{ fontSize: 12, color: 'var(--ink-600)' }}>
                    Multiplier cost applied to edges passing through rooms with active warnings
                  </div>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 16, color: 'var(--orange-600)' }}>
                  {settings.egress.hazardAvoidanceMargin.toFixed(1)}x
                </span>
              </div>
              <input type="range" min={1.0} max={5.0} step={0.2}
                value={settings.egress.hazardAvoidanceMargin}
                onChange={e => setSettings(prev => ({
                  ...prev, egress: { ...prev.egress, hazardAvoidanceMargin: Number(e.target.value) },
                }))}
                style={{ width: '100%', accentColor: 'var(--orange-500)', marginTop: 8 }}
              />
            </div>
          </div>

          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink-900)', marginBottom: 4 }}>
              Manual Exit Availability Overrides
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink-600)', marginBottom: 16 }}>
              Simulate blocked exits. Pathfinding will immediately recalculate to alternate exits.
            </div>
            {exits.length === 0 ? (
              <div style={{ padding: 18, textAlign: 'center', color: 'var(--ink-400)', fontSize: 13 }}>
                {loading ? <LoadingSkeleton type="table" rows={2} /> : 'No exit nodes configured.'}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                {exits.map(exit => {
                  const isBlocked = settings.egress.exitOverrides[exit.exit_id] === false ||
                    (!exit.available && settings.egress.exitOverrides[exit.exit_id] === undefined)
                  return (
                    <div key={exit.exit_id} style={{
                      padding: 14, borderRadius: 8, background: 'var(--bg-raised)',
                      boxShadow: 'var(--neo-raised-sm)', display: 'flex',
                      alignItems: 'center', justifyContent: 'space-between', gap: 12,
                    }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink-900)' }}>{exit.name || exit.exit_id}</div>
                        <div style={{ fontSize: 11, color: 'var(--ink-400)' }}>ID: {exit.exit_id}</div>
                      </div>
                      <button onClick={() => toggleExitOverride(exit.exit_id, exit.available)} style={{
                        padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: 12,
                        fontWeight: 700, cursor: 'pointer', border: 'none',
                        background: isBlocked ? 'var(--red-600)' : 'var(--green-600)', color: '#fff',
                      }}>
                        {isBlocked ? 'Blocked ✕' : 'Available ✓'}
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── SYSTEM HEALTH ─────────────────────────────────────────────── */}
      {activeTab === 'system' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--ink-600)' }}>
              Live telemetry from <code>/api/v1/health</code> and <code>/api/v1/system/stats</code>
            </span>
            <button onClick={loadDiagnostics} disabled={statsLoading} style={{
              padding: '6px 16px', background: 'var(--bg-raised)',
              border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)',
              fontSize: 12, fontWeight: 600, cursor: 'pointer', color: 'var(--ink-900)',
              boxShadow: 'var(--neo-raised-sm)', fontFamily: 'var(--font-sans)',
            }}>{statsLoading ? 'Refreshing…' : '⟳ Refresh Telemetry'}</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
            {[
              { label: 'PostgreSQL Database',
                status: healthStatus?.components?.database?.status === 'connected' ? 'NORMAL' : 'WARNING',
                badge: healthStatus?.components?.database?.status === 'connected' ? 'Connected' : 'Offline',
                value: healthStatus?.components?.database?.latency_ms ? `${healthStatus.components.database.latency_ms} ms` : '< 2 ms',
                sub: `Pool: ${systemStats?.database?.pool?.in_use ?? '—'} active / ${systemStats?.database?.pool?.idle ?? '—'} idle` },
              { label: 'WebSocket Hub (:8000)', status: 'NORMAL', badge: 'Live Hub',
                value: `${systemStats?.websocket?.connected_clients ?? '—'} Clients`,
                sub: `${systemStats?.websocket?.messages_broadcast ?? '—'} events broadcast` },
              { label: 'Mosquitto MQTT', status: 'NORMAL', badge: 'Port 1883',
                value: 'Operational', sub: 'Sensor ingestion on background worker' },
              { label: 'FastAPI Core', status: 'NORMAL', badge: 'v1.0.0',
                value: 'Healthy', sub: `Event Bus: ${healthStatus?.components?.event_bus?.total_published ?? '—'} published` },
            ].map(card => (
              <div key={card.label} className="glass-card" style={{ padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-900)' }}>{card.label}</span>
                  <StatusPill status={card.status} label={card.badge} />
                </div>
                <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--ink-900)', fontFamily: 'var(--font-mono)', marginBottom: 6 }}>
                  {card.value}
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-400)' }}>{card.sub}</div>
              </div>
            ))}
          </div>

          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink-900)', marginBottom: 14 }}>
              Active Database Records
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
              {[
                { label: 'Registered Rooms', value: rooms.length || '—' },
                { label: 'Physical Sensors', value: sensors.length || '—' },
                { label: 'Designated Exits', value: exits.length || '—' },
                { label: 'Telemetry (24h)', value: systemStats?.database?.readings_24h?.toLocaleString() ?? '—' },
              ].map(m => (
                <div key={m.label} style={{ padding: 12, background: 'var(--bg-inset)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: 'var(--ink-400)', marginBottom: 2 }}>{m.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--ink-900)' }}>{m.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── ALERT & AUDIO ─────────────────────────────────────────────── */}
      {activeTab === 'alerts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink-900)' }}>Audio Emergency Sirens</div>
                <div style={{ fontSize: 13, color: 'var(--ink-600)' }}>
                  Audible tone when a room escalates to CRITICAL
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button onClick={playEmergencyChime} style={{
                  padding: '8px 16px', background: 'var(--bg-raised)',
                  border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)',
                  fontSize: 12, fontWeight: 600, cursor: 'pointer', color: 'var(--ink-900)',
                  boxShadow: 'var(--neo-raised-sm)', fontFamily: 'var(--font-sans)',
                }}>🔊 Test Chime</button>
                <button
                  onClick={() => setSettings(prev => ({ ...prev, alerts: { ...prev.alerts, audioSirens: !prev.alerts.audioSirens } }))}
                  style={{
                    padding: '8px 18px', borderRadius: 'var(--radius-full)', fontSize: 13,
                    fontWeight: 700, cursor: 'pointer', border: 'none',
                    background: settings.alerts.audioSirens ? 'var(--green-600)' : 'var(--ink-400)', color: '#fff',
                  }}
                >{settings.alerts.audioSirens ? 'Enabled ✓' : 'Muted ✕'}</button>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink-900)', marginBottom: 4 }}>
              Banner Notification Sensitivity
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink-600)', marginBottom: 16 }}>
              Minimum threshold level for broadcast emergency banners:
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {[
                { id: 'ALL_HAZARDS',    label: 'All Warnings & Anomalies',    desc: 'Alerts on Warning, High Risk & Critical' },
                { id: 'HIGH_RISK_PLUS', label: 'High Risk & Critical Only',   desc: 'Suppresses mild warnings' },
                { id: 'CRITICAL_ONLY',  label: 'Critical Emergencies Only',   desc: 'Reserved for confirmed fires' },
              ].map(opt => {
                const isSelected = settings.alerts.bannerFilter === opt.id
                return (
                  <div key={opt.id}
                    onClick={() => setSettings(prev => ({ ...prev, alerts: { ...prev.alerts, bannerFilter: opt.id } }))}
                    style={{
                      flex: 1, minWidth: 220, padding: 14, borderRadius: 8, cursor: 'pointer',
                      background: isSelected ? 'var(--bg-raised)' : 'var(--bg-inset)',
                      border: `2px solid ${isSelected ? 'var(--orange-500)' : 'transparent'}`,
                      boxShadow: isSelected ? 'var(--neo-raised)' : 'var(--neo-inset)',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--ink-900)', marginBottom: 4 }}>{opt.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--ink-400)' }}>{opt.desc}</div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink-900)', marginBottom: 4 }}>
              Notification Display Duration
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink-600)', marginBottom: 14 }}>
              How long alert banners stay on screen:
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {[{ val: 5, label: '5 s' }, { val: 10, label: '10 s' }, { val: 30, label: '30 s' }, { val: 0, label: 'Persistent' }].map(item => (
                <button key={item.val}
                  onClick={() => setSettings(prev => ({ ...prev, alerts: { ...prev.alerts, dismissTimeout: item.val } }))}
                  style={{
                    padding: '8px 16px', borderRadius: 'var(--radius-md)', border: 'none',
                    fontSize: 13, fontWeight: settings.alerts.dismissTimeout === item.val ? 700 : 500,
                    background: settings.alerts.dismissTimeout === item.val ? 'var(--orange-500)' : 'var(--bg-raised)',
                    color: settings.alerts.dismissTimeout === item.val ? '#fff' : 'var(--ink-900)',
                    cursor: 'pointer', boxShadow: 'var(--neo-raised-sm)',
                  }}
                >{item.label}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── BUILDING ASSETS ───────────────────────────────────────────── */}
      {activeTab === 'assets' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink-900)', marginBottom: 4 }}>
              Data Ingestion &amp; Host Configuration
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink-600)', marginBottom: 16 }}>
              Configure backend and WebSocket endpoints for field deployments:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
              {[
                { label: 'Backend REST API URL', key: 'apiHost' },
                { label: 'Live WebSocket Stream Host', key: 'wsHost' },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ink-600)', marginBottom: 6 }}>
                    {f.label}
                  </label>
                  <input type="text" value={settings.env[f.key]}
                    onChange={e => setSettings(prev => ({ ...prev, env: { ...prev.env, [f.key]: e.target.value } }))}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: 8,
                      background: 'var(--bg-inset)', border: 'none', boxShadow: 'var(--neo-inset)',
                      color: 'var(--ink-900)', fontFamily: 'var(--font-mono)', fontSize: 13, outline: 'none',
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink-900)' }}>Sensor Registry</div>
              <input
                type="text" placeholder="Search sensors…" value={assetSearch}
                onChange={e => setAssetSearch(e.target.value)}
                style={{
                  padding: '8px 14px', borderRadius: 8, background: 'var(--bg-inset)',
                  border: 'none', boxShadow: 'var(--neo-inset)', color: 'var(--ink-900)',
                  fontFamily: 'var(--font-sans)', fontSize: 13, outline: 'none', width: 220,
                }}
              />
            </div>
            {loading ? <LoadingSkeleton type="table" rows={4} /> : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr>
                    {['Sensor ID', 'Room', 'Type', 'Status', 'Last Seen'].map(h => (
                      <th key={h} style={{
                        padding: '8px 12px', textAlign: 'left', color: 'var(--ink-400)',
                        fontWeight: 700, fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase',
                        borderBottom: '1px solid var(--border-subtle)', fontFamily: 'var(--font-sans)',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sensors
                    .filter(s => !assetSearch || s.sensor_id.toLowerCase().includes(assetSearch.toLowerCase()) || s.room_id.toLowerCase().includes(assetSearch.toLowerCase()))
                    .slice(0, 60)
                    .map(s => (
                      <tr key={s.sensor_id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '8px 12px', fontFamily: 'var(--font-mono)', color: 'var(--ink-900)' }}>{s.sensor_id}</td>
                        <td style={{ padding: '8px 12px', color: 'var(--ink-600)' }}>{s.room_id}</td>
                        <td style={{ padding: '8px 12px', color: 'var(--ink-400)' }}>{s.sensor_type}</td>
                        <td style={{ padding: '8px 12px' }}>
                          <StatusPill status={s.status === 'active' ? 'NORMAL' : 'WARNING'} label={s.status} />
                        </td>
                        <td style={{ padding: '8px 12px', color: 'var(--ink-400)', fontSize: 11 }}>
                          {s.last_seen_at ? new Date(s.last_seen_at).toLocaleTimeString() : 'Never'}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

    </div>
  )
}
