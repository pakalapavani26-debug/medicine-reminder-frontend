import React, { useEffect, useState } from 'react'
import { userApi } from '../services/api'
import MedicineForm from '../components/MedicineForm'
import MedicineList from '../components/MedicineList'
import toast from 'react-hot-toast'
import { RiUserAddLine, RiUserLine } from 'react-icons/ri'

export default function AddMedicine() {
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [showUserForm, setShowUserForm] = useState(false)
  const [userForm, setUserForm] = useState({ name: '', email: '', phone: '' })
  const [creatingUser, setCreatingUser] = useState(false)
  const [activeTab, setActiveTab] = useState('add')

  const loadUsers = () => {
    userApi.getAll().then(r => setUsers(r.data)).catch(err => toast.error(err.message))
  }

  useEffect(() => { loadUsers() }, [])

  const handleCreateUser = async (e) => {
    e.preventDefault()
    setCreatingUser(true)
    try {
      const res = await userApi.create(userForm)
      toast.success(`User "${res.data.name}" created!`)
      setUserForm({ name: '', email: '', phone: '' })
      setShowUserForm(false)
      loadUsers()
      setSelectedUser(String(res.data.id))
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCreatingUser(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Medicines</h1>
        <p className="page-subtitle">Manage your medicine list and schedule</p>
      </div>

      {/* User Bar */}
      <div className="user-bar" style={{ marginBottom: 28 }}>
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
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => setShowUserForm(v => !v)}
        >
          <RiUserAddLine size={14} />
          {showUserForm ? 'Cancel' : 'New User'}
        </button>
      </div>

      {/* Create User Mini-Form */}
      {showUserForm && (
        <div className="form-card" style={{ marginBottom: 28, maxWidth: '100%' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, marginBottom: 16 }}>
            Create New User
          </h3>
          <form onSubmit={handleCreateUser}>
            <div className="form-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input className="form-input" placeholder="Full name" required
                  value={userForm.name}
                  onChange={e => setUserForm({ ...userForm, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input className="form-input" type="email" placeholder="email@example.com" required
                  value={userForm.email}
                  onChange={e => setUserForm({ ...userForm, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" placeholder="+1 234 567 8900"
                  value={userForm.phone}
                  onChange={e => setUserForm({ ...userForm, phone: e.target.value })} />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary btn-sm" disabled={creatingUser}>
                {creatingUser ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabs */}
      <div className="filter-tabs">
        <button className={`filter-tab ${activeTab === 'add' ? 'active' : ''}`} onClick={() => setActiveTab('add')}>
          + Add Medicine
        </button>
        <button className={`filter-tab ${activeTab === 'list' ? 'active' : ''}`} onClick={() => setActiveTab('list')}>
          Medicine List
        </button>
      </div>

      {activeTab === 'add' ? (
        <MedicineForm
          userId={selectedUser}
          onSuccess={() => { setActiveTab('list'); setRefreshKey(k => k + 1) }}
        />
      ) : (
        <>
          <div className="section-header" style={{ marginBottom: 16 }}>
            <div className="section-title">All Medicines</div>
          </div>
          <MedicineList userId={selectedUser} refreshKey={refreshKey} />
        </>
      )}
    </div>
  )
}
