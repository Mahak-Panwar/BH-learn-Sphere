// frontend/src/pages/Home.jsx
import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/api.js'
import CourseCard from '../components/CourseCard.jsx'

export default function Home() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    setLoading(true)
    api.get('/api/courses', { params: { sort: 'popular', pageSize: 8 } })
      .then((res) => setCourses(res.data.items || []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-10">
      <section className="bg-white border rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900">Learn anything, anytime</h1>
        <p className="text-gray-600 mt-1">Discover top-rated courses and track your progress.</p>
        <div className="mt-4">
          <button
            onClick={() => navigate('/browse')}
            className="px-4 py-2 rounded bg-brand-600 text-white hover:bg-brand-700"
          >
            Browse Courses
          </button>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-semibold">Popular Courses</h2>
          <Link to="/browse" className="text-brand-700 hover:underline">See all</Link>
        </div>
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {courses.map((c) => <CourseCard key={c.id} course={c} />)}
          </div>
        )}
      </section>
    </div>
  )
}