import React, { useEffect, useState } from 'react'
import { userApi, reminderApi } from '../services/api'
import toast from 'react-hot-toast'
import { format, isToday, isYesterday, parseISO } from 'date-fns'
import { RiUserLine } from 'react-icons/ri'

const statusMeta = {
  TAKEN:   { color: 'var(--teal)',     bg: 'var(--teal-dim)',     icon: '✅' },
  MISSED:  { color: 'var(--coral)',    bg: 'var(--coral-dim)',    icon: '❌' },
  PENDING: { color: 'var(--amber)',    bg: 'var(--amber-dim)',    icon: '⏰' },
  SNOOZED: { color: 'var(--lavender)', bg: 'var(--lavender-dim)', icon: '💤' },
}

function groupByDate(reminders) {
  const groups = {}
  reminders.forEach(r => {
    const key = format(parseISO(r.reminderTime), 'yyyy-MM-dd')
    if (!groups[key]) groups[key] = []
    groups[key].push(r)
  })
  return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]))
}

function dayLabel(dateStr) {
  const d = parseISO(dateStr)
  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return format(d, 'EEEE, MMMM d yyyy')
}

export default function History() {
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState('')
  const [reminders, setReminders] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    userApi.getAll().then(r => setUsers(r.data)).catch(err => toast.error(err.message))
  }, [])

  useEffect(() => {
    if (!selectedUser) return
    setLoading(true)
    reminderApi.getByUser(selectedUser)
      .then(r => setReminders(r.data))
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false))
  }, [selectedUser])

  const groups = groupByDate(reminders)

  const takenCount  = reminders.filter(r => r.status === 'TAKEN').length
  const missedCount = reminders.filter(r => r.status === 'MISSED').length
  const adherence   = reminders.length
    ? Math.round((takenCount / reminders.length) * 100)
    : 0

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">History</h1>
        <p className="page-subtitle">Your complete medication timeline</p>
      </div>

      {/* User Bar */}
      <div className="user-bar">
        <RiUserLine size={16} style={{ color: 'var(--text-muted)' }} />
        <span className="user-bar-label">User:</span>
        <select
          className="form-select"
          style={{ maxWidth: 240, padding: '6px 36px 6px 12px' }}
          value={selectedUser}
          onChange={e => setSelectedUser(e.target.value)}
        >
          <option value="">— Select User —</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
        </select>
      </div>

      {/* Adherence Summary */}
      {selectedUser && reminders.length > 0 && (
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '20px 24px',
          marginBottom: 28, display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'center'
        }}>
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Adherence Rate</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 800, color: adherence >= 80 ? 'var(--teal)' : adherence >= 50 ? 'var(--amber)' : 'var(--coral)' }}>
              {adherence}%
            </div>
          </div>
          <div style={{ width: 1, height: 48, background: 'var(--border)' }} />
          <div style={{ display: 'flex', gap: 24 }}>
            <div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Total</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>{reminders.length}</div>
            </div>
            <div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Taken</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--teal)' }}>{takenCount}</div>
            </div>
            <div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Missed</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--coral)' }}>{missedCount}</div>
            </div>
          </div>

          {/* Adherence Bar */}
          <div style={{ flex: 1, minWidth: 160 }}>
            <div style={{ height: 8, background: 'var(--bg-elevated)', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 99,
                width: `${adherence}%`,
                background: adherence >= 80
                  ? 'linear-gradient(90deg, var(--teal), #7dd8c8)'
                  : adherence >= 50
                  ? 'linear-gradient(90deg, var(--amber), #fcd34d)'
                  : 'linear-gradient(90deg, var(--coral), #fca5a5)',
                transition: 'width 0.6s ease',
              }} />
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="loading-container"><div className="spinner" /></div>
      ) : !selectedUser ? (
        <div className="empty-state">
          <div className="empty-icon">👤</div>
          <div className="empty-title">Select a user</div>
          <div className="empty-text">Choose a user to view their medication history.</div>
        </div>
      ) : reminders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <div className="empty-title">No history yet</div>
          <div className="empty-text">Reminders will appear here once they are created.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          {groups.map(([dateKey, items]) => (
            <div key={dateKey}>
              <div style={{
                fontSize: 13, fontWeight: 600, color: 'var(--text-muted)',
                textTransform: 'uppercase', letterSpacing: '0.8px',
                marginBottom: 12, paddingBottom: 8,
                borderBottom: '1px solid var(--border)'
              }}>
                {dayLabel(dateKey + 'T00:00:00')}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {items.map((r, i) => {
                  const meta = statusMeta[r.status] || statusMeta.PENDING
                  return (
                    <div
                      key={r.id}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 14,
                        padding: '14px 16px',
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        animation: `fadeUp 0.3s ease ${i * 0.03}s both`,
                      }}
                    >
                      <div style={{
                        width: 36, height: 36, borderRadius: 10,
                        background: meta.bg, display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: 16, flexShrink: 0,
                      }}>
                        {meta.icon}
                      </div>

                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{r.medicineName}</div>
                        {r.dosage && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.dosage}</div>}
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          {format(parseISO(r.reminderTime), 'hh:mm a')}
                        </div>
                        {r.takenAt && (
                          <div style={{ fontSize: 11, color: 'var(--teal)' }}>
                            taken {format(parseISO(r.takenAt), 'hh:mm a')}
                          </div>
                        )}
                      </div>

                      <span className={`badge badge-${r.status.toLowerCase()}`} style={{ flexShrink: 0 }}>
                        {r.status}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
