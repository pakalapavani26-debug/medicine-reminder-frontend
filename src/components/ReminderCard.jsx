import React from 'react'
import { format } from 'date-fns'
import { reminderApi } from '../services/api'
import toast from 'react-hot-toast'
import { RiCheckLine, RiAlarmWarningLine, RiTimeLine, RiDeleteBinLine } from 'react-icons/ri'

export default function ReminderCard({ reminder, onRefresh, index = 0 }) {
  const { id, medicineName, dosage, reminderTime, status, notes, takenAt } = reminder

  const date = new Date(reminderTime)
  const timeStr = format(date, 'hh:mm')
  const ampm = format(date, 'a')
  const dateStr = format(date, 'MMM d')

  const handleTaken = async () => {
    try {
      await reminderApi.markTaken(id)
      toast.success('Marked as taken ✓')
      onRefresh?.()
    } catch (err) { toast.error(err.message) }
  }

  const handleSnooze = async () => {
    try {
      await reminderApi.snooze(id, 10)
      toast.success('Snoozed for 10 minutes')
      onRefresh?.()
    } catch (err) { toast.error(err.message) }
  }

  const handleDelete = async () => {
    try {
      await reminderApi.delete(id)
      toast.success('Reminder deleted')
      onRefresh?.()
    } catch (err) { toast.error(err.message) }
  }

  const statusColors = {
    PENDING: 'var(--amber)',
    TAKEN: 'var(--teal)',
    MISSED: 'var(--coral)',
    SNOOZED: 'var(--lavender)',
  }

  return (
    <div
      className="reminder-card"
      style={{
        animationDelay: `${index * 0.04}s`,
        borderLeft: `3px solid ${statusColors[status] || 'var(--border)'}`,
      }}
    >
      {/* Time */}
      <div className="reminder-time-block">
        <div className="reminder-time">{timeStr}</div>
        <div className="reminder-ampm">{ampm}</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{dateStr}</div>
      </div>

      <div className="reminder-divider" />

      {/* Info */}
      <div className="reminder-info">
        <div className="reminder-med-name">{medicineName}</div>
        {dosage && <div className="reminder-dosage">{dosage}</div>}
        {notes && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{notes}</div>}
        {takenAt && (
          <div style={{ fontSize: 12, color: 'var(--teal)', marginTop: 4 }}>
            ✓ Taken at {format(new Date(takenAt), 'hh:mm a')}
          </div>
        )}
        <div style={{ marginTop: 6 }}>
          <span className={`badge badge-${status.toLowerCase()}`}>
            {status}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="reminder-actions">
        {status === 'PENDING' && (
          <>
            <button className="btn btn-primary btn-sm btn-icon" onClick={handleTaken} title="Mark Taken">
              <RiCheckLine size={15} />
            </button>
            <button className="btn btn-secondary btn-sm btn-icon" onClick={handleSnooze} title="Snooze 10min">
              <RiTimeLine size={15} />
            </button>
          </>
        )}
        <button className="btn btn-ghost btn-sm btn-icon" onClick={handleDelete} title="Delete">
          <RiDeleteBinLine size={14} />
        </button>
      </div>
    </div>
  )
}
