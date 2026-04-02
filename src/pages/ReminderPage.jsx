import React, { useEffect, useState } from 'react'
import { userApi, reminderApi } from '../services/api'
import ReminderCard from '../components/ReminderCard'
import toast from 'react-hot-toast'
import { RiUserLine } from 'react-icons/ri'

const STATUSES = ['ALL', 'PENDING', 'TAKEN', 'MISSED', 'SNOOZED']

export default function ReminderPage() {
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState('')
  const [reminders, setReminders] = useState([])
  const [filter, setFilter] = useState('ALL')
  const [loading, setLoading] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    userApi.getAll().then(r => setUsers(r.data)).catch(err => toast.error(err.message))
  }, [])

  useEffect(() => {
    if (!selectedUser) return
    setLoading(true)
    const fetch = filter === 'ALL'
      ? reminderApi.getByUser(selectedUser)
      : reminderApi.getByUserAndStatus(selectedUser, filter)

    fetch.then(r => setReminders(r.data))
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false))
  }, [selectedUser, filter, refreshKey])

  const pendingCount = reminders.filter(r => r.status === 'PENDING').length

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Reminders</h1>
        <p className="page-subtitle">Track and manage all your medicine reminders</p>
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
        {pendingCount > 0 && (
          <span className="badge badge-pending" style={{ marginLeft: 'auto' }}>
            {pendingCount} pending
          </span>
        )}
      </div>

      {/* Filters */}
      <div className="filter-tabs">
        {STATUSES.map(s => (
          <button
            key={s}
            className={`filter-tab ${filter === s ? 'active' : ''}`}
            onClick={() => setFilter(s)}
          >
            {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-container"><div className="spinner" /></div>
      ) : !selectedUser ? (
        <div className="empty-state">
          <div className="empty-icon">👤</div>
          <div className="empty-title">Select a user</div>
          <div className="empty-text">Choose a user to view their reminders.</div>
        </div>
      ) : reminders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⏰</div>
          <div className="empty-title">No reminders found</div>
          <div className="empty-text">
            {filter === 'ALL'
              ? 'No reminders yet. Add a medicine and set a reminder.'
              : `No ${filter.toLowerCase()} reminders.`}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {reminders.map((r, i) => (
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
