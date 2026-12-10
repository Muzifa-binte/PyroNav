import React, { useEffect, useState, useCallback } from 'react'
import BuildingMap2D from '../components/BuildingMap2D'
import MapLegend from '../components/MapLegend'
import StatusPill from '../components/StatusPill'
import LoadingSkeleton from '../components/LoadingSkeleton'
import * as api from '../services/api'
import { wsEventBus } from '../hooks/useWebSocket'

// View removed - only Dijkstra is used

// ── Small helpers ────────────────────────────────────────────────────────────
function SectionLabel({ children }) {
  return (
    <div style={{
      fontSize: 10,
      fontWeight: 700,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      color: 'var(--ink-400)',
      marginBottom: 6,
    }}>
      {children}
    </div>
  )
}

function Divider() {
  return <div style={{ height: 1, background: 'var(--border-subtle, rgba(0,0,0,0.07))', margin: '14px 0' }} />
}

function RouteSteps({ nodeIds, color }) {
  if (!nodeIds || nodeIds.length === 0) return null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8 }}>
      {nodeIds.map((n, idx) => (
        <div key={`${n}-${idx}`} style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          paddingLeft: 4,
        }}>
          <span style={{
            background: color,
            color: '#fff',
            borderRadius: '50%',
            width: 20,
            height: 20,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 9,
            fontWeight: 700,
            flexShrink: 0,
          }}>
            {idx + 1}
          </span>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
            {idx > 0 && (
              <div style={{ width: 1, height: 10, background: `${color}44`, position: 'absolute', marginLeft: -13 }} />
            )}
            <span style={{ fontSize: 12, color: 'var(--ink-700, #374151)' }}>
              {n.replace(/_/g, ' ').replace(/^J /, 'Junction ').replace(/^EXIT /, 'Exit ')}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

function AlgoResultPanel({ label, route, color, accentBg }) {
  if (!route) return null
  const noRoute = route.status === 'NO_VALID_ROUTE' || route.status === 'NO_AVAILABLE_EXIT'

  return (
    <div style={{
      borderRadius: 10,
      border: `1px solid ${noRoute ? 'rgba(214,40,40,0.3)' : color + '44'}`,
      background: noRoute ? 'rgba(214,40,40,0.04)' : accentBg,
      padding: '12px 14px',
      flex: 1,
      minWidth: 0,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <span style={{
          width: 10, height: 10, borderRadius: '50%',
          background: noRoute ? '#D62828' : color,
          flexShrink: 0,
        }} />
        <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--ink-900)' }}>{label}</span>
      </div>

      {noRoute ? (
        <div style={{ fontSize: 11, color: '#D62828', fontWeight: 600 }}>
          ✕ {route.status === 'NO_AVAILABLE_EXIT' ? 'No exits available' : 'No valid route'}
        </div>
      ) : (
        <>
          <div style={{ fontSize: 12, color: 'var(--ink-600)', fontWeight: 600, marginBottom: 4 }}>
            → {(route.exit_id || '').replace(/-/g, ' ')}
          </div>
          {route.total_cost != null && (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: color, fontWeight: 700 }}>
              {route.total_cost} m
            </div>
          )}
          <RouteSteps nodeIds={route.node_ids} color={color} />
        </>
      )}
    </div>
  )
}

// Hazard levels that block a room for evacuation routes (Member 3's default policy)
const BLOCKING_LEVELS = ['CRITICAL', 'HIGH_RISK']

// ── Main Page ────────────────────────────────────────────────────────────────
export default function Evacuation() {
  const [building,      setBuilding]      = useState(null)
  const [rooms,         setRooms]         = useState([])
  const [route,         setRoute]         = useState(null)
  const [exits,         setExits]         = useState([])
  const [loading,       setLoading]       = useState(true)
  const [calcLoading,   setCalcLoading]   = useState(false)
  const [origin,        setOrigin]        = useState('main_lobby')
  const [toast,         setToast]         = useState(null)
  const [fireAlarm,     setFireAlarm]     = useState(false)

  // Derived route for map
  const displayRoute = route

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 4000)
  }, [])

  const autoCalculateOnAlarm = useCallback(async (affectedRoomId = null, message = '🔥 Hazard detected — route recalculated!') => {
    try {
      // When a room becomes hazardous, automatically set it as origin and calculate route FROM that room
      let newOrigin = affectedRoomId || origin
      
      if (affectedRoomId && BLOCKING_LEVELS.includes(rooms.find(r => r.room_id === affectedRoomId)?.current_hazard_level)) {
        // Set the hazardous room as the new origin
        newOrigin = affectedRoomId
        setOrigin(newOrigin)
        const roomName = rooms.find(r => r.room_id === affectedRoomId)?.name || affectedRoomId
        message = `🔥 ${roomName} is CRITICAL — showing evacuation route`
      }
      
      const result = await api.calculateRoute(newOrigin)
      setRoute(result)
      setFireAlarm(true)
      showToast(message)
    } catch (_) {}
  }, [origin, rooms, showToast])

  // WebSocket listeners
  useEffect(() => {
    const onRouteUpdate = (e) => {
      const data = e.detail?.data ?? e.detail
      const incoming = data?.route || data
      if (!incoming?.status) return
      setRoute(incoming)
      showToast(`Route recalculated — ${new Date().toLocaleTimeString()}`)
    }
    
    const onRoomStatus = async (e) => {
      const data = e.detail?.data ?? e.detail
      if (!data?.room_id || !data.hazard_level) return
      
      console.log('🔥 Room status changed:', data.room_id, '→', data.hazard_level)
      
      // Keep the map's room colours live (they were only read at page load)
      setRooms(prev => prev.map(r =>
        r.room_id === data.room_id ? { ...r, current_hazard_level: data.hazard_level } : r
      ))
      
      // IMPORTANT: When a room becomes hazardous, automatically show route FROM that red room
      if (BLOCKING_LEVELS.includes(data.hazard_level)) {
        const roomName = rooms.find(r => r.room_id === data.room_id)?.name || data.room_id.replace(/_/g, ' ')
        console.log('🚨 Room is now CRITICAL! Showing evacuation route FROM:', data.room_id)
        autoCalculateOnAlarm(data.room_id, `🔥 ${roomName} is CRITICAL — showing evacuation route`)
      } else if (data.previous_level && BLOCKING_LEVELS.includes(data.previous_level)) {
        // The hazard cleared: recalculate from current origin
        const roomName = rooms.find(r => r.room_id === data.room_id)?.name || data.room_id.replace(/_/g, ' ')
        console.log('✅ Hazard cleared in:', data.room_id)
        // Don't change origin when hazard clears, just recalculate current route
        try {
          const result = await api.calculateRoute(origin)
          setRoute(result)
          showToast(`✅ ${roomName} safe again — route updated`)
        } catch (_) {}
      }
    }
    
    const onExitStatusChange = (e) => {
      const data = e.detail?.data ?? e.detail
      if (!data?.exit_id) return
      
      console.log('🚪 Exit status changed:', data.exit_id, '→', data.available)
      
      // Update exits list
      setExits(prev => prev.map(ex =>
        ex.exit_id === data.exit_id ? { ...ex, available: data.available } : ex
      ))
      
      // If an exit becomes unavailable and it's the current route's exit, recalculate
      if (!data.available && route?.exit_id === data.exit_id) {
        console.log('⚠️ Current exit blocked! Recalculating route...')
        autoCalculateOnAlarm(origin, `⚠️ ${data.exit_id} blocked — finding alternate exit`)
      }
    }
    
    wsEventBus.addEventListener('route_updated', onRouteUpdate)
    wsEventBus.addEventListener('room_status_changed', onRoomStatus)
    wsEventBus.addEventListener('exit_status_changed', onExitStatusChange)
    
    return () => {
      wsEventBus.removeEventListener('route_updated', onRouteUpdate)
      wsEventBus.removeEventListener('room_status_changed', onRoomStatus)
      wsEventBus.removeEventListener('exit_status_changed', onExitStatusChange)
    }
  }, [origin, showToast, autoCalculateOnAlarm, rooms, route])

  // Fire alarm while any room is HIGH_RISK or CRITICAL; off again once they recover
  useEffect(() => {
    setFireAlarm(rooms.some(r => BLOCKING_LEVELS.includes(r.current_hazard_level)))
  }, [rooms])

  // Initial load
  useEffect(() => {
    async function load() {
      try {
        const [b, r, rt, ex] = await Promise.all([
          api.getBuilding(), api.getRooms(), api.getCurrentRoute(), api.getExits(),
        ])
        
        console.log('📊 Data loaded:', {
          building: b ? 'loaded' : 'missing',
          rooms: r.rooms?.length || 0,
          exits: ex.exits?.length || 0,
          route: rt?.status || 'none'
        })
        
        setBuilding(b)
        setRooms(r.rooms || [])
        setExits(ex.exits || [])
        
        console.log('🚪 Exits set:', ex.exits)
        
        // If there's a current route, use it; otherwise calculate one
        if (rt && rt.status !== 'NO_ROUTE_CALCULATED') {
          setRoute(rt)
        } else {
          // Auto-calculate initial route from main lobby
          try {
            const initialRoute = await api.calculateRoute(origin)
            setRoute(initialRoute)
          } catch (e) {
            console.error('Initial route calculation failed:', e)
          }
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleCalculateSingle = async () => {
    setCalcLoading(true)
    try {
      const result = await api.calculateRoute(origin)
      setRoute(result)
    } catch (e) {
      alert(`Route calculation failed: ${e.message}`)
    } finally {
      setCalcLoading(false)
    }
  }

  const activeRoute = route
  const noRoute = activeRoute &&
    (activeRoute.status === 'NO_VALID_ROUTE' || activeRoute.status === 'NO_AVAILABLE_EXIT')

  return (
    <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* ── Fire alarm banner ── */}
      {fireAlarm && (
        <div style={{
          background: '#D62828',
          color: '#fff',
          padding: '10px 18px',
          borderRadius: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontWeight: 700,
          fontSize: 14,
        }}>
          <span>🔥 FIRE ALARM ACTIVE — Evacuation routes displayed below</span>
          <button onClick={() => setFireAlarm(false)} style={{
            background: 'rgba(255,255,255,0.18)',
            border: '1px solid rgba(255,255,255,0.4)',
            color: '#fff',
            borderRadius: 6,
            padding: '3px 12px',
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
          }}>Dismiss</button>
        </div>
      )}

      {/* ── Legend + toast ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <p style={{ fontSize: 12, color: 'var(--ink-400)', margin: 0 }}>
          Evacuation route <span style={{ color: '#2563EB' }}>●</span> safe path &nbsp;·&nbsp;
          Hazardous corridor <span style={{ color: '#DC2626' }}>━</span> fire detected &nbsp;·&nbsp;
          Outer path <span style={{ color: '#2E8B57' }}>- -</span> perimeter
        </p>
        {toast && (
          <div style={{
            padding: '6px 14px',
            background: 'rgba(37,99,235,0.10)',
            border: '1px solid #2563EB',
            borderRadius: 8,
            color: '#2563EB',
            fontSize: 12,
            fontWeight: 600,
            alignSelf: 'center',
          }}>
            ↻ {toast}
          </div>
        )}
      </div>

      {/* ── Main two-column body ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16, alignItems: 'start' }}>

        {/* ── LEFT: Map ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="glass-card" style={{ padding: 14 }}>
            {/* Map header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, color: 'var(--ink-900)' }}>
                Live Evacuation Map
              </span>
              {/* Path type pills — show when a route is active */}
              {displayRoute?.status === 'ROUTE_FOUND' && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '2px 9px', background: 'rgba(255,106,26,0.10)', border: '1px solid #FF6A1A', borderRadius: 100, fontSize: 10, fontWeight: 700, color: '#E5530A' }}>
                    <span style={{ width: 14, height: 3, background: '#FF6A1A', borderRadius: 2 }} />
                    Route
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '2px 9px', background: 'rgba(46,139,87,0.08)', border: '1px solid #2E8B57', borderRadius: 100, fontSize: 10, fontWeight: 700, color: '#2E8B57' }}>
                    <span style={{ width: 14, height: 2, borderTop: '2px dashed #2E8B57' }} />
                    Outer
                  </span>
                </div>
              )}
            </div>

            {loading
              ? <LoadingSkeleton type="map" height={420} />
              : <BuildingMap2D
                  building={building}
                  rooms={rooms}
                  route={displayRoute}
                />}
          </div>

          <MapLegend compact />
        </div>

        {/* ── RIGHT: Controls + Results ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* ── CARD 1: Route Controls ── */}
          <div className="glass-card" style={{ padding: 16 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, color: 'var(--ink-900)', marginBottom: 14 }}>
              Route Controls
            </div>

            {/* Origin room */}
            <SectionLabel>Origin Room</SectionLabel>
            <select
              value={origin}
              onChange={e => setOrigin(e.target.value)}
              style={{
                width: '100%',
                marginBottom: 14,
                background: 'var(--bg-inset)',
                boxShadow: 'var(--neo-inset)',
                border: 'none',
                borderRadius: 8,
                padding: '9px 12px',
                color: 'var(--ink-900)',
                fontSize: 13,
                outline: 'none',
                fontFamily: 'var(--font-sans)',
                cursor: 'pointer',
                appearance: 'auto',
              }}
            >
              {rooms.length === 0
                ? <option value="main_lobby">Main Lobby & Reception</option>
                : rooms.map(r => <option key={r.room_id} value={r.room_id}>{r.name}</option>)
              }
            </select>

            {/* Route calculation info */}
            <SectionLabel>Route Calculation</SectionLabel>
            <div style={{ 
              padding: '10px 12px', 
              background: 'rgba(37,99,235,0.08)', 
              border: '1px solid rgba(37,99,235,0.3)',
              borderRadius: 8,
              marginBottom: 14 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 20 }}>🧭</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#2563EB' }}>Optimal Safe Route</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-600)' }}>Avoids hazardous areas</div>
                </div>
              </div>
            </div>

            {/* Primary action button */}
            <button
              onClick={handleCalculateSingle}
              disabled={calcLoading}
              style={{
                width: '100%',
                padding: '11px 0',
                background: calcLoading ? 'var(--ink-300, #D1D5DB)' : '#2563EB',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                fontWeight: 700,
                fontSize: 14,
                cursor: calcLoading ? 'not-allowed' : 'pointer',
                fontFamily: 'var(--font-sans)',
                marginBottom: 8,
                transition: 'background 0.15s',
              }}
            >
              {calcLoading ? '⏳ Calculating…' : 'Calculate Route'}
            </button>

            {/* Simulate fire alarm */}
            <button
              onClick={() => { setFireAlarm(true); autoCalculateOnAlarm() }}
              disabled={calcLoading}
              style={{
                width: '100%',
                padding: '9px 0',
                background: 'rgba(214,40,40,0.06)',
                color: '#D62828',
                border: '1px solid rgba(214,40,40,0.35)',
                borderRadius: 10,
                fontWeight: 700,
                fontSize: 13,
                cursor: calcLoading ? 'not-allowed' : 'pointer',
                fontFamily: 'var(--font-sans)',
                transition: 'background 0.15s',
              }}
            >
              🔥 Simulate Fire Alarm
            </button>
          </div>

          {/* ── CARD 2: Route Result ── */}
          {route && route.status !== 'NO_ROUTE_CALCULATED' ? (
            <div className="glass-card" style={{
              padding: 16,
              borderLeft: `3px solid ${noRoute ? '#D62828' : '#2563EB'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <span style={{
                  padding: '3px 10px',
                  borderRadius: 100,
                  fontSize: 10,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  background: noRoute ? 'rgba(214,40,40,0.10)' : 'rgba(37,99,235,0.10)',
                  color: noRoute ? '#D62828' : '#2563EB',
                }}>
                  {noRoute ? route.status.replace(/_/g, ' ') : route.status.replace(/_/g, ' ')}
                </span>
              </div>

              {noRoute ? (
                <div style={{ fontSize: 13, color: '#D62828', fontWeight: 600 }}>
                  {route.status === 'NO_AVAILABLE_EXIT' ? (
                    // All exits are blocked
                    <>
                      All exits are blocked or unavailable.
                      <div style={{ fontSize: 11, color: 'var(--ink-600)', marginTop: 6 }}>
                        {exits.filter(e => !e.available).length} of {exits.length} exits blocked
                      </div>
                    </>
                  ) : (
                    // Exits are available but paths to them are blocked
                    <>
                      All paths to available exits are blocked.
                      <div style={{ fontSize: 11, color: 'var(--ink-600)', marginTop: 6 }}>
                        {exits.filter(e => e.available).length} exit{exits.filter(e => e.available).length !== 1 ? 's' : ''} available but unreachable
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink-900)', marginBottom: 4 }}>
                    → {(route.exit_id || '').replace(/-/g, ' ')}
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ink-600)', fontWeight: 600 }}>
                      {route.total_cost} m
                    </span>
                  </div>

                  <SectionLabel>Route Steps</SectionLabel>
                  <RouteSteps
                    nodeIds={route.node_ids}
                    color='#2563EB'
                  />
                </>
              )}
            </div>
          ) : null}

          {/* ── CARD 3: Available Exits ── */}
          <div className="glass-card" style={{ padding: 16 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, color: 'var(--ink-900)', marginBottom: 12 }}>
              Available Exits
            </div>

            {exits.length === 0 ? (
              <div style={{ color: 'var(--ink-400)', fontSize: 12, fontStyle: 'italic' }}>
                Loading exit data...
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {exits.map((e, i) => {
                  const isOpen = e.available !== false // default to true if not specified
                  return (
                    <div key={e.exit_id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 0',
                      borderBottom: i < exits.length - 1 ? '1px solid var(--border-subtle, rgba(0,0,0,0.06))' : 'none',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{
                          width: 8, height: 8, borderRadius: '50%',
                          background: isOpen ? '#2E8B57' : '#D62828',
                          flexShrink: 0,
                        }} />
                        <span style={{ fontSize: 13, color: 'var(--ink-900)', fontWeight: 500 }}>
                          {e.name || e.exit_id}
                        </span>
                      </div>
                      <div style={{
                        padding: '3px 10px',
                        borderRadius: 100,
                        fontSize: 10,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        background: isOpen ? 'rgba(46,139,87,0.10)' : 'rgba(214,40,40,0.10)',
                        color: isOpen ? '#2E8B57' : '#D62828',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}>
                        {isOpen ? (
                          <>
                            <span style={{ fontSize: 12 }}>✓</span>
                            Open
                          </>
                        ) : (
                          <>
                            <span style={{ fontSize: 12 }}>✕</span>
                            Blocked
                          </>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* ── CARD 4: Outer Path info ── */}
          <div className="glass-card" style={{ padding: 14, borderLeft: '3px solid #2E8B57' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, color: 'var(--ink-900)', marginBottom: 6 }}>
              Outer Perimeter Path
            </div>
            <p style={{ fontSize: 12, color: 'var(--ink-600)', lineHeight: 1.6, margin: 0 }}>
              The <strong style={{ color: '#2E8B57' }}>green dashed ring</strong> traces the building's
              outer corridor — the perimeter evacuation route connecting all 5 emergency exits
              while avoiding every interior room.
            </p>
            <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {['EXIT NW', 'EXIT NE', 'EXIT SE', 'EXIT S', 'EXIT SW'].map((ex, i, arr) => (
                <React.Fragment key={ex}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#2E8B57', background: 'rgba(46,139,87,0.10)', padding: '2px 7px', borderRadius: 4 }}>
                    {ex}
                  </span>
                  {i < arr.length - 1 && <span style={{ fontSize: 10, color: 'var(--ink-400)', alignSelf: 'center' }}>→</span>}
                </React.Fragment>
              ))}
            </div>
          </div>

        </div>
        {/* end right column */}
      </div>
    </div>
  )
}
