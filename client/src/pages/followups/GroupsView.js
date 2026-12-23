import React, { useCallback, useEffect, useState } from 'react'
import axios, { API } from '../../api'

const EMPTY = { name: '', description: '', color: '#60a5fa', whatsappAccountId: '' }

export default function GroupsView() {
  const [groups, setGroups] = useState([])
  const [ungroupedCount, setUngroupedCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [waAccounts, setWaAccounts] = useState([])

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const [gRes, waRes] = await Promise.all([
        axios.get(`${API}/followups/groups`),
        axios.get(`${API}/followups/whatsapp-accounts`),
      ])
      if (gRes.data.success) {
        setGroups(gRes.data.groups)
        setUngroupedCount(gRes.data.ungroupedCount || 0)
      }
      if (waRes.data.success) setWaAccounts(waRes.data.accounts.filter((a) => a.isActive))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const openAdd = () => { setErr(''); setModal({ id: null, form: { ...EMPTY } }) }
  const openEdit = (g) => {
    setErr('')
    setModal({ id: g._id, form: { name: g.name, description: g.description || '', color: g.color || '#60a5fa', whatsappAccountId: g.whatsappAccountId ? (g.whatsappAccountId._id || g.whatsappAccountId) : '' } })
  }

  const save = async () => {
    setBusy(true); setErr('')
    try {
      if (modal.id) await axios.put(`${API}/followups/groups/${modal.id}`, modal.form)
      else await axios.post(`${API}/followups/groups`, modal.form)
      setModal(null)
      await fetch()
    } catch (e) {
      setErr(e.response?.data?.error || 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (g) => {
    if (!window.confirm(`Delete group "${g.name}"? Members in this group will become ungrouped.`)) return
    await axios.delete(`${API}/followups/groups/${g._id}`)
    await fetch()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <span style={{ color: 'var(--muted)', fontSize: 13 }}>
          Organize members into groups so you can filter and remind them separately.
        </span>
        <button className='btn-start' onClick={openAdd}>+ New group</button>
      </div>

      {loading ? (
        <div className='loading-card'><div className='spinner' /><p>Loading groups…</p></div>
      ) : groups.length === 0 ? (
        <p style={{ color: 'var(--muted)' }}>No groups yet. Create one, then assign members from the Members tab.</p>
      ) : (
        <div className='table-wrapper'>
          <table>
            <thead>
              <tr>
                <th style={{ width: 32 }}></th>
                <th>Name</th>
                <th>Description</th>
                <th>WhatsApp</th>
                <th>Members</th>
                <th style={{ width: 160 }}></th>
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => (
                <tr key={g._id}>
                  <td>
                    <span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 3, background: g.color || '#60a5fa' }} />
                  </td>
                  <td><strong>{g.name}</strong></td>
                  <td style={{ color: 'var(--muted)', fontSize: 13 }}>{g.description || '—'}</td>
                  <td style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {g.whatsappAccountId ? (g.whatsappAccountId.label || '—') : <span style={{ opacity: 0.5 }}>default</span>}
                  </td>
                  <td>{g.memberCount}</td>
                  <td>
                    <button className='btn-ghost' style={{ padding: '2px 8px' }} onClick={() => openEdit(g)}>Edit</button>
                    <button className='btn-ghost' style={{ padding: '2px 8px' }} onClick={() => remove(g)}>Delete</button>
                  </td>
                </tr>
              ))}
              <tr style={{ opacity: 0.6 }}>
                <td><span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 3, background: 'rgba(148,163,184,0.3)' }} /></td>
                <td>Ungrouped</td>
                <td style={{ color: 'var(--muted)', fontSize: 13 }}>Members not assigned to any group</td>
                <td></td>
                <td>{ungroupedCount}</td>
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className='modal-overlay' onClick={() => setModal(null)}>
          <div className='modal-card' onClick={(e) => e.stopPropagation()}>
            <button className='modal-close btn-ghost' onClick={() => setModal(null)}>✕ Close</button>
            <h3 style={{ marginTop: 0 }}>{modal.id ? 'Edit group' : 'New group'}</h3>
            {err && <p style={{ color: 'var(--error,#ef4444)', fontSize: 13 }}>{err}</p>}
            <div className='control-group'>
              <label>Name *</label>
              <input value={modal.form.name} onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, name: e.target.value } }))} />
            </div>
            <div className='control-group'>
              <label>Description</label>
              <input value={modal.form.description} onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, description: e.target.value } }))} />
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <div className='control-group' style={{ maxWidth: 120 }}>
                <label>Color</label>
                <input type='color' value={modal.form.color} onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, color: e.target.value } }))} />
              </div>
              <div className='control-group' style={{ flex: 1, minWidth: 180 }}>
                <label>WhatsApp account (Meta API)</label>
                <select value={modal.form.whatsappAccountId} onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, whatsappAccountId: e.target.value } }))}>
                  <option value=''>Default (env / fallback)</option>
                  {waAccounts.map((a) => (
                    <option key={a._id} value={a._id}>{a.label}{a.displayPhone ? ` (${a.displayPhone})` : ''}</option>
                  ))}
                </select>
              </div>
            </div>
            <button className='btn-start' disabled={busy} onClick={save}>
              {busy ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
