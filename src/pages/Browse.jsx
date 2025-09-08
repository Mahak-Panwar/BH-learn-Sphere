// frontend/src/pages/Browse.jsx
import React, { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../lib/api.js'
import SearchBar from '../components/SearchBar.jsx'
import CourseCard from '../components/CourseCard.jsx'
import useDebounce from '../hooks/useDebounce.js'

function useQuery() {
  const { search } = useLocation()
  return useMemo(() => new URLSearchParams(search), [search])
}

export default function Browse() {
  const query = useQuery()
  const navigate = useNavigate()
  const [q, setQ] = useState(query.get('q') || '')
  const [category, setCategory] = useState(query.get('category') || '')
  const [sort, setSort] = useState(query.get('sort') || 'popular')
  const [page, setPage] = useState(Number(query.get('page') || 1))
  const [pageSize] = useState(12)

  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  const debouncedQ = useDebounce(q, 400)

  function syncUrl(nextPage = page) {
    const params = new URLSearchParams()
    if (debouncedQ) params.set('q', debouncedQ)
    if (category) params.set('category', category)
    if (sort) params.set('sort', sort)
    params.set('page', String(nextPage))
    params.set('pageSize', String(pageSize))
    navigate(`/browse?${params.toString()}`, { replace: true })
  }

  useEffect(() => {
    syncUrl(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ, category, sort])

  useEffect(() => {
    const qParams = Object.fromEntries(new URLSearchParams(window.location.search))
    setLoading(true)
    api.get('/api/courses', { params: qParams })
      .then((res) => {
        setItems(res.data.items || [])
        setTotal(res.data.total || 0)
        setPage(Number(qParams.page || 1))
      })
      .finally(() => setLoading(false))
  }, [window.location.search])

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="space-y-6">
      <div className="bg-white border rounded-lg p-4 space-y-3">
        <div className="grid md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <SearchBar value={q} onChange={setQ} />
          </div>
          <div className="flex gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex-1 border rounded-md px-3 py-2"
            >
              <option value="">All categories</option>
              <option value="development">Development</option>
              <option value="web">Web</option>
              <option value="data">Data</option>
              <option value="python">Python</option>
              <option value="design">Design</option>
            </select>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-40 border rounded-md px-3 py-2"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>
        <div className="text-sm text-gray-500">Found {total} results</div>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : items.length === 0 ? (
        <p className="text-gray-500">No courses match your search.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((c) => <CourseCard key={c.id} course={c} />)}
          </div>
          <div className="flex items-center justify-center gap-2 mt-6">
            <button
              disabled={page <= 1}
              onClick={() => { const p = page - 1; setPage(p); syncUrl(p) }}
              className="px-3 py-1 rounded border disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-sm text-gray-600">Page {page} / {totalPages}</span>
            <button
              disabled={page >= totalPages}
              onClick={() => { const p = page + 1; setPage(p); syncUrl(p) }}
              className="px-3 py-1 rounded border disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}