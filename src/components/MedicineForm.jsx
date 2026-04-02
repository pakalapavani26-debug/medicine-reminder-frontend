import React, { useState } from 'react'
import { medicineApi } from '../services/api'
import toast from 'react-hot-toast'

const DEFAULT_FORM = {
  name: '',
  dosage: '',
  description: '',
  frequency: 'DAILY',
  startDate: '',
  endDate: '',
  isActive: true,
}

export default function MedicineForm({ userId, onSuccess }) {
  const [form, setForm] = useState(DEFAULT_FORM)
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (!userId) { toast.error('Please select a user first'); return }
    if (!form.name.trim()) { toast.error('Medicine name is required'); return }

    setLoading(true)
    try {
      const payload = {
        ...form,
        startDate: form.startDate ? form.startDate + ':00' : null,
        endDate: form.endDate ? form.endDate + ':00' : null,
      }
      await medicineApi.add(userId, payload)
      toast.success(`${form.name} added successfully!`)
      setForm(DEFAULT_FORM)
      onSuccess?.()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="form-card">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
          Add New Medicine
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Fill in the details for a new medicine entry.
        </p>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Medicine Name *</label>
          <input
            name="name"
            value={form.name}
            onChange={handle}
            placeholder="e.g. Paracetamol"
            className="form-input"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Dosage</label>
          <input
            name="dosage"
            value={form.dosage}
            onChange={handle}
            placeholder="e.g. 500mg"
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Frequency</label>
          <select name="frequency" value={form.frequency} onChange={handle} className="form-select">
            <option value="DAILY">Daily</option>
            <option value="TWICE_DAILY">Twice Daily</option>
            <option value="THREE_TIMES_DAILY">Three Times Daily</option>
            <option value="WEEKLY">Weekly</option>
            <option value="CUSTOM">Custom</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Status</label>
          <select name="isActive" value={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.value === 'true' })} className="form-select">
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Start Date</label>
          <input type="datetime-local" name="startDate" value={form.startDate} onChange={handle} className="form-input" />
        </div>

        <div className="form-group">
          <label className="form-label">End Date</label>
          <input type="datetime-local" name="endDate" value={form.endDate} onChange={handle} className="form-input" />
        </div>

        <div className="form-group full">
          <label className="form-label">Description / Notes</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handle}
            placeholder="Optional notes about this medicine..."
            className="form-textarea"
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={() => setForm(DEFAULT_FORM)}>
          Reset
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Adding...' : '+ Add Medicine'}
        </button>
      </div>
    </form>
  )
}

