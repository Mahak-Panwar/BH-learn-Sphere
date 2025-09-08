// frontend/src/pages/Instructor.jsx
import React, { useState } from 'react'
import api from '../lib/api.js'

export default function Instructor() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState(0)
  const [categories, setCategories] = useState('development,web')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  async function createCourse(e) {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    try {
      const res = await api.post('/api/courses', {
        title,
        description,
        price: Number(price),
        categories: categories.split(',').map((s) => s.trim()).filter(Boolean),
        sections: []
      })
      setMessage(`Created course: ${res.data.title}`)
      setTitle('')
      setDescription('')
      setPrice(0)
    } catch (e) {
      setMessage(e?.response?.data?.error || 'Failed to create course')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-semibold mb-4">Instructor Panel</h1>
      <form onSubmit={createCourse} className="bg-white border rounded-lg p-4 space-y-3">
        <input className="w-full border rounded px-3 py-2" placeholder="Title" value={title} onChange={(e)=>setTitle(e.target.value)} required />
        <textarea className="w-full border rounded px-3 py-2" placeholder="Description" rows="4" value={description} onChange={(e)=>setDescription(e.target.value)} required />
        <div className="grid grid-cols-2 gap-3">
          <input className="border rounded px-3 py-2" type="number" placeholder="Price" value={price} onChange={(e)=>setPrice(e.target.value)} />
          <input className="border rounded px-3 py-2" placeholder="Categories (comma separated)" value={categories} onChange={(e)=>setCategories(e.target.value)} />
        </div>
        <button disabled={saving} className="px-4 py-2 rounded bg-brand-600 text-white">
          {saving ? 'Creating...' : 'Create Course'}
        </button>
        {message && <div className="text-sm text-gray-700">{message}</div>}
      </form>
    </div>
  )
}