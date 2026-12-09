import React, { useEffect, useState, useCallback, useMemo } from 'react'
import LoadingSkeleton from '../components/LoadingSkeleton'
import StatusPill from '../components/StatusPill'
import * as api from '../services/api'
import { wsEventBus } from '../hooks/useWebSocket'

// CSS-var palette per category (kept consistent with the rest of the app)
const CAT_COLOR_VAR = {
  UNKNOWN_SENSOR: 'var(--amber-500)',
  INVALID_MESSAGE: 'var(--orange-500)',
  REPLAY: 'var(--violet-600)',
  FLOOD: 'var(--red-600)',
  SUSPICIOUS_PATTERN: 'var(--red-600)',
  AUTH_FAILURE: 'var(--red-600)',
  IDS: 'var(--violet-600)',
  default: 'var(--violet-600)',
}

const SEV_STATUS = {
  HIGH: 'CRITICAL', CRITICAL: 'CRITICAL',
  MEDIUM: 'WARNING', WARNING: 'WARNING',
  LOW: 'NORMAL', INFO: 'INFO',
}

const ATTACKS = [
  { id: 'spoof',     label: 'Spoofed Sensor',   desc: 'Unregistered ID SMOKE-ICU-99 publishes — suppression attempt', severity: 'HIGH' },
  { id: 'malformed', label: 'Malformed Packet', desc: 'Non-JSON payload at a valid topic', severity: 'MEDIUM' },
  { id: 'impossible',label: 'Impossible Value', desc: 'smoke = −50 ppm — physically impossible', severity: 'LOW' },
  { id: 'replay',    label: 'Replay Burst',     desc: 'Same message_id ×4 — DB rejects the duplicates', severity: 'MEDIUM' },
  { id: 'flood',     label: 'Message Flood',    desc: '20 messages from one sensor in seconds', severity: 'HIGH' },
]

const REFRESH_MS = 5000

export default function NetworkSecurity() {
  const [events, setEvents] = useState([])
  const [stats, setStats] = useState(null)
  const [sensors, setSensors] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [busy, setBusy] = useState(null)        // attack currently running
  const [flash, setFlash] = useState(null)      // transient "launched" banner
  const [liveCount, setLiveCount] = useState(0) // events received via WebSocket

  const refresh = useCallback(async () => {
    try {
      const [e, s, ss] = await Promise.all([
        api.getSecurityEvents(100),
        api.getSecurityStats(),
        api.getSecuritySensors(),
      ])
      setEvents(e.events || [])
      setStats(s)
      setSensors(ss.sensors || [])
    } catch { /* transient; next poll retries */ }
    finally { setLoading(false) }
  }, [])

  // Initial + polling (IDS events also arrive live; the poll is the safety net
  // for events the page was not subscribed to see, e.g. before it loaded)
  useEffect(() => {
    refresh()
    const t = setInterval(refresh, REFRESH_MS)
    return () => clearInterval(t)
  }, [refresh])

  // Live: every ids_event_detected lands instantly
  useEffect(() => {
    const onIDSEvent = (e) => {
      const ev = e.detail?.data ?? e.detail
      if (ev) {
        setEvents(prev => [ev, ...prev.filter(p => p.event_id !== ev.event_id)].slice(0, 199))
        setLiveCount(c => c + 1)
      }
    }
    wsEventBus.addEventListener('ids_event_detected', onIDSEvent)
    return () => wsEventBus.removeEventListener('ids_event_detected', onIDSEvent)
  }, [])

  const launch = async (attackId) => {
    setBusy(attackId)
    setFlash(null)
    try {
      const res = await api.launchAttack(attackId)
      setFlash({ attack: attackId, ok: true, msg: `Published ${res.messages_published} message(s) — watch the feed` })
      setTimeout(refresh, 2500)  // pick up the security_events row
    } catch (err) {
      setFlash({ attack: attackId, ok: false, msg: err.message })
    } finally {
      setBusy(null)
    }
  }

  const byCategory = useMemo(() => {
    const m = new Map()
    for (const ev of events) m.set(ev.category, (m.get(ev.category) || 0) + 1)
    return m
  }, [events])

  const flaggedSensors = sensors.filter(s => s.flagged).length
  const highCount = (stats?.by_severity || []).filter(s => s.severity === 'HIGH').reduce((a, s) => a + s.count, 0)

  return (
    <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* ── Header: status of the defence ─────────────────────────────── */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <SummaryCard label="IDS Events (total)" value={events.length} color="var(--violet-600)" />
        <SummaryCard label="High Severity" value={highCount} color="var(--red-600)" />
        <SummaryCard label="Flagged Sensors" value={flaggedSensors} color="var(--amber-500)" />
        <SummaryCard label="Trusted Sensors" value={sensors.length - flaggedSensors} color="var(--green-500, var(--emerald-500))" />
      </div>

      {/* ── Attack Lab ────────────────────────────────────────────────── */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{
          padding: '12px 20px', borderBottom: '1px solid var(--border-subtle)',
          fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700,
          color: 'var(--ink-900)', display: 'flex', alignItems: 'center', gap: 8,
        }}>
          🧪 Attack Lab
          <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--ink-400)', fontFamily: 'var(--font-sans)' }}>
            fires real messages at the broker — the full pipeline must catch them
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10, padding: 16, flexWrap: 'wrap' }}>
          {ATTACKS.map(a => (
            <button
              key={a.id}
              onClick={() => launch(a.id)}
              disabled={busy !== null}
              title={a.desc}
              style={{
                padding: '10px 14px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                border: `1px solid ${busy === a.id ? 'var(--red-600)' : 'var(--border-subtle)'}`,
                background: busy === a.id ? 'rgba(244,63,94,0.08)' : 'var(--bg-inset)',
                color: 'var(--ink-900)', fontFamily: 'var(--font-sans)', fontSize: 13,
                opacity: busy !== null && busy !== a.id ? 0.5 : 1,
              }}
            >
              <div style={{ fontWeight: 700 }}>{busy === a.id ? '⏳ Launching…' : a.label}</div>
              <div style={{ fontSize: 10, color: 'var(--ink-400)' }}>{a.severity} · {a.desc}</div>
            </button>
          ))}
        </div>
        {flash && (
          <div style={{
            margin: '0 16px 16px', padding: '10px 14px', borderRadius: 'var(--radius-md)',
            fontSize: 12, fontFamily: 'var(--font-mono)',
            background: flash.ok ? 'rgba(16,185,129,0.08)' : 'rgba(244,63,94,0.08)',
            color: flash.ok ? 'var(--green-500, var(--emerald-500))' : 'var(--red-600)',
          }}>
            {flash.ok ? `✓ ${flash.attack} — ${flash.msg}` : `✗ ${flash.attack} — ${flash.msg}`}
          </div>
        )}
      </div>

      {/* ── Sensor trust panel ────────────────────────────────────────── */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{
          padding: '12px 20px', borderBottom: '1px solid var(--border-subtle)',
          fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, color: 'var(--ink-900)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        }}>
          Sensor Trust Status
          <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--ink-400)', fontFamily: 'var(--font-sans)' }}>
            every registered sensor; incidents = IDS events attributed to it
          </span>
        </div>
        <div style={{ maxHeight: 260, overflowY: 'auto' }}>
          {loading ? <div style={{ padding: 20 }}><LoadingSkeleton type="table" rows={3} /></div> : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr>
                  {['Sensor', 'Room', 'Type', 'Live Status', 'Incidents', 'Last Seen', 'Trust'].map(h => (
                    <th key={h} style={{
                      padding: '8px 14px', textAlign: 'left', color: 'var(--ink-400)',
                      fontWeight: 700, fontSize: 9, letterSpacing: '0.06em', textTransform: 'uppercase',
                      borderBottom: '1px solid var(--border-subtle)', position: 'sticky', top: 0,
                      background: 'var(--bg-card, var(--bg-inset))', fontFamily: 'var(--font-sans)',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sensors.slice(0, 60).map(s => (
                  <tr key={s.sensor_id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '7px 14px', fontFamily: 'var(--font-mono)', color: 'var(--ink-900)' }}>{s.sensor_id}</td>
                    <td style={{ padding: '7px 14px', color: 'var(--ink-600)' }}>{s.room_id}</td>
                    <td style={{ padding: '7px 14px', color: 'var(--ink-400)' }}>{s.sensor_type}</td>
                    <td style={{ padding: '7px 14px' }}>
                      <StatusPill status={s.sensor_status === 'active' ? 'NORMAL' : 'WARNING'} label={s.sensor_status} />
                    </td>
                    <td style={{
                      padding: '7px 14px', fontFamily: 'var(--font-mono)',
                      color: s.incident_count > 0 ? 'var(--orange-500)' : 'var(--ink-400)',
                      fontWeight: s.incident_count > 0 ? 700 : 400,
                    }}>{s.incident_count}</td>
                    <td style={{ padding: '7px 14px', color: 'var(--ink-400)', fontSize: 10 }}>
                      {s.last_seen_at ? new Date(s.last_seen_at).toLocaleTimeString() : 'never'}
                    </td>
                    <td style={{ padding: '7px 14px' }}>
                      <StatusPill
                        status={s.flagged ? 'CRITICAL' : (s.incident_count > 0 ? 'WARNING' : 'NORMAL')}
                        label={s.flagged ? 'FLAGGED' : (s.incident_count > 0 ? 'WATCH' : 'TRUSTED')}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── Live event feed ──────────────────────────────────────────── */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{
          padding: '12px 20px', borderBottom: '1px solid var(--border-subtle)',
          fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, color: 'var(--ink-900)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        }}>
          <span>IDS Event Log {liveCount > 0 && (
            <span style={{ fontSize: 10, color: 'var(--green-500, var(--emerald-500))', fontFamily: 'var(--font-mono)' }}>
              ● {liveCount} live
            </span>
          )}</span>
          <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--ink-400)', fontFamily: 'var(--font-sans)' }}>
            {byCategory.size} categor{byCategory.size === 1 ? 'y' : 'ies'} · updates every event + 5 s
          </span>
        </div>

        {loading ? (
          <div style={{ padding: 20 }}><LoadingSkeleton type="table" rows={4} /></div>
        ) : events.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🛡️</div>
            <div style={{ color: 'var(--ink-400)', fontFamily: 'var(--font-sans)' }}>No IDS events recorded</div>
            <div style={{ fontSize: 12, color: 'var(--ink-400)', marginTop: 4, fontFamily: 'var(--font-sans)' }}>
              Launch an attack from the Attack Lab above to see the detectors respond
            </div>
          </div>
        ) : (
          <div style={{ maxHeight: 400, overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr>
                  {['Time', 'Category', 'Source', 'Severity', 'Reason'].map(h => (
                    <th key={h} style={{
                      padding: '10px 16px', textAlign: 'left', color: 'var(--ink-400)',
                      fontWeight: 700, fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase',
                      borderBottom: '1px solid var(--border-subtle)', whiteSpace: 'nowrap',
                      position: 'sticky', top: 0, background: 'var(--bg-card, var(--bg-inset))',
                      fontFamily: 'var(--font-sans)',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {events.map((ev, i) => {
                  const catColor = CAT_COLOR_VAR[ev.category] || CAT_COLOR_VAR.default
                  const sevKey = SEV_STATUS[(ev.severity || 'INFO').toUpperCase()] || 'INFO'
                  return (
                    <tr
                      key={ev.event_id || i}
                      onClick={() => setSelected(selected === ev ? null : ev)}
                      style={{
                        borderBottom: '1px solid var(--border-subtle)',
                        borderLeft: `3px solid ${catColor}`,
                        cursor: 'pointer',
                        background: selected === ev ? 'rgba(255,106,26,0.04)' : 'transparent',
                      }}
                    >
                      <td style={{ padding: '10px 16px', color: 'var(--ink-400)', fontSize: 11, fontFamily: 'var(--font-mono)' }} className="tabular">
                        {ev.timestamp ? new Date(ev.timestamp).toLocaleTimeString() : '—'}
                      </td>
                      <td style={{ padding: '10px 16px', color: catColor, fontWeight: 600, fontFamily: 'var(--font-sans)' }}>
                        {ev.category || '—'}
                      </td>
                      <td style={{ padding: '10px 16px', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--ink-600)' }}>
                        {ev.source || '—'}
                      </td>
                      <td style={{ padding: '10px 16px' }}>
                        <StatusPill status={sevKey} label={ev.severity || 'INFO'} />
                      </td>
                      <td style={{ padding: '10px 16px', color: 'var(--ink-900)', maxWidth: 350, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--font-sans)' }}>
                        {ev.description || '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        {selected && selected.metadata && (
          <div style={{
            padding: '12px 20px', background: 'var(--bg-inset)', fontSize: 11,
            fontFamily: 'var(--font-mono)', color: 'var(--ink-600)', whiteSpace: 'pre-wrap',
          }}>
            {JSON.stringify(selected.metadata, null, 2)}
          </div>
        )}
      </div>

      <div style={{
        background: 'var(--bg-inset)', borderRadius: 'var(--radius-md)',
        padding: '12px 16px', fontSize: 12, color: 'var(--ink-400)', fontFamily: 'var(--font-sans)',
      }}>
        ℹ IDS is rule-based by design: registered-ID check, JSON schema, semantic plausibility,
        DB-confirmed replay bursts, and rate flood detection. Every event here was caught by a real
        detector against a real message — no simulated detections.
      </div>
    </div>
  )
}

function SummaryCard({ label, value, color }) {
  return (
    <div className="glass-card" style={{ flex: '1 1 140px', padding: 16, borderLeft: `4px solid ${color}`, minWidth: 140 }}>
      <div style={{ fontSize: 11, color: 'var(--ink-400)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, fontFamily: 'var(--font-sans)' }}>
        {label}
      </div>
      <div className="tabular" style={{ fontSize: 28, fontWeight: 700, color, fontFamily: 'var(--font-mono)' }}>
        {value}
      </div>
    </div>
  )
}
