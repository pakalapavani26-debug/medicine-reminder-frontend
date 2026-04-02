import React, { useEffect, useState } from 'react'
import { medicineApi, reminderApi } from '../services/api'
import toast from 'react-hot-toast'
import { RiDeleteBinLine, RiToggleLine, RiAlarmAddLine, RiCapsuleLine } from 'react-icons/ri'
import { format } from 'date-fns'

export default function MedicineList({ userId, refreshKey }) {
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(false)
  const [reminderModal, setReminderModal] = useState(null)
  const [reminderTime, setReminderTime] = useState('')

  const load = async () => {
    if (!userId) return
    setLoading(true)
    try {
      const res = await medicineApi.getByUser(userId)
      setMedicines(res.data)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [userId, refreshKey])

  const handleToggle = async (id) => {
    try {
      await medicineApi.toggleActive(id)
      toast.success('Status updated')
      load()
    } catch (err) { toast.error(err.message) }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return
    try {
      await medicineApi.delete(id)
      toast.success(`${name} deleted`)
      load()
    } catch (err) { toast.error(err.message) }
  }

  const handleAddReminder = async () => {
    if (!reminderTime) { toast.error('Select a reminder time'); return }
    try {
      await reminderApi.create(reminderModal.id, {
        reminderTime: reminderTime + ':00',
        status: 'PENDING',
      })
      toast.success('Reminder set!')
      setReminderModal(null)
      setReminderTime('')
    } catch (err) { toast.error(err.message) }
  }

  if (loading) return (
    <div className="loading-container"><div className="spinner" /></div>
  )

  if (!userId) return (
    <div className="empty-state">
      <div className="empty-icon">👤</div>
      <div className="empty-title">No user selected</div>
      <div className="empty-text">Select a user to view their medicines.</div>
    </div>
  )

  if (medicines.length === 0) return (
    <div className="empty-state">
      <div className="empty-icon"><RiCapsuleLine /></div>
      <div className="empty-title">No medicines yet</div>
      <div className="empty-text">Add your first medicine to get started.</div>
    </div>
  )

  return (
    <>
      <div className="card-grid">
        {medicines.map((med, i) => (
          <div key={med.id} className="medicine-card" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="medicine-card-header">
              <div>
                <div className="medicine-name">{med.name}</div>
                {med.dosage && <div className="medicine-dosage">{med.dosage}</div>}
              </div>
              <span className={`badge badge-${med.isActive ? 'active' : 'inactive'}`}>
                {med.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>

            {med.description && (
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {med.description}
              </p>
            )}

            <div className="medicine-meta">
              {med.frequency && (
                <span className="meta-chip">🔁 {med.frequency.replace('_', ' ')}</span>
              )}
              {med.startDate && (
                <span className="meta-chip">▶ {format(new Date(med.startDate), 'MMM d')}</span>
              )}
              {med.endDate && (
                <span className="meta-chip">⏹ {format(new Date(med.endDate), 'MMM d')}</span>
              )}
            </div>

            <div className="medicine-card-actions">
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setReminderModal(med)}
                title="Add Reminder"
              >
                <RiAlarmAddLine size={14} /> Remind
              </button>
              <button
                className="btn btn-ghost btn-sm btn-icon"
                onClick={() => handleToggle(med.id)}
                title="Toggle Active"
              >
                <RiToggleLine size={16} />
              </button>
              <button
                className="btn btn-danger btn-sm btn-icon"
                onClick={() => handleDelete(med.id, med.name)}
                title="Delete"
              >
                <RiDeleteBinLine size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Reminder Modal */}
      {reminderModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200
        }}>
          <div className="form-card" style={{ width: 360 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
              Set Reminder — {reminderModal.name}
            </h3>
            <div className="form-group">
              <label className="form-label">Reminder Date & Time</label>
              <input
                type="datetime-local"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="form-input"
              />
            </div>
            <div className="form-actions">
              <button className="btn btn-secondary" onClick={() => setReminderModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddReminder}>Set Reminder</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
