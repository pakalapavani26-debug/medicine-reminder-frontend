import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { userApi, medicineApi, reminderApi } from '../services/api'
import toast from 'react-hot-toast'
import ReminderCard from '../components/ReminderCard'
import { RiCapsuleLine, RiAlarmLine, RiCheckLine, RiUserLine } from 'react-icons/ri'

export default function Home() {
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState('')
  const [stats, setStats] = useState({ medicines: 0, pending: 0, taken: 0, missed: 0 })
  const [todayReminders, setTodayReminders] = useState([])
  const [loading, setLoading] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    userApi.getAll().then(r => setUsers(r.data)).catch(err => toast.error(err.message))
  }, [])

  useEffect(() => {
    if (!selectedUser) return
    setLoading(true)
    Promise.all([
      medicineApi.getByUser(selectedUser),
      reminderApi.getTodayByUser(selectedUser),
      reminderApi.getByUserAndStatus(selectedUser, 'PENDING'),
      reminderApi.getByUserAndStatus(selectedUser, 'TAKEN'),
      reminderApi.getByUserAndStatus(selectedUser, 'MISSED'),
    ]).then(([meds, today, pending, taken, missed]) => {
      setStats({
        medicines: meds.data.length,
        pending: pending.data.length,
        taken: taken.data.length,
        missed: missed.data.length,
      })
      setTodayReminders(today.data)
    }).catch(err => toast.error(err.message))
      .finally(() => setLoading(false))
  }, [selectedUser, refreshKey])

  const statItems = [
    { icon: '💊', label: 'Total Medicines', value: stats.medicines, color: 'var(--teal)', bg: 'var(--teal-dim)' },
    { icon: '⏰', label: 'Pending', value: stats.pending, color: 'var(--amber)', bg: 'var(--amber-dim)' },
    { icon: '✅', label: 'Taken Today', value: stats.taken, color: 'var(--teal)', bg: 'var(--teal-dim)' },
    { icon: '❌', label: 'Missed', value: stats.missed, color: 'var(--coral)', bg: 'var(--coral-dim)' },
  ]

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Stay on top of your medication schedule</p>
      </div>

      {/* User Selector */}
      <div className="user-bar">
        <RiUserLine size={16} style={{ color: 'var(--text-muted)' }} />
        <span className="user-bar-label">Viewing as:</span>
        <select
          className="form-select"
          style={{ maxWidth: 240, padding: '6px 36px 6px 12px' }}
          value={selectedUser}
          onChange={e => setSelectedUser(e.target.value)}
        >
          <option value="">— Select User —</option>
          {users.map(u => (
            <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
          ))}
        </select>
        {!users.length && (
          <Link to="/add-medicine" style={{ fontSize: 13, color: 'var(--teal)', marginLeft: 8 }}>
            Create a user first →
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {statItems.map((s, i) => (
          <div key={s.label} className="stat-card" style={{ animationDelay: `${i * 0.08}s` }}>
            <div className="stat-icon" style={{ background: s.bg }}>{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Today's Reminders */}
      <div className="section-header">
        <div className="section-title">
          Today's Reminders
          {todayReminders.length > 0 && (
            <span style={{
              marginLeft: 10, fontSize: 13, fontWeight: 500,
              color: 'var(--text-muted)', fontFamily: 'var(--font-body)'
            }}>
              {todayReminders.length} scheduled
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <div className="live-dot" />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Live</span>
        </div>
      </div>

      {loading ? (
        <div className="loading-container"><div className="spinner" /></div>
      ) : !selectedUser ? (
        <div className="empty-state">
          <div className="empty-icon">👤</div>
          <div className="empty-title">Select a user above</div>
          <div className="empty-text">Choose a user profile to see today's reminders.</div>
        </div>
      ) : todayReminders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎉</div>
          <div className="empty-title">All clear for today!</div>
          <div className="empty-text">No reminders scheduled for today.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {todayReminders.map((r, i) => (
            <ReminderCard
              key={r.id}
              reminder={r}
              index={i}
              onRefresh={() => setRefreshKey(k => k + 1)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
