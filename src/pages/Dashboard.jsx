// frontend/src/pages/Dashboard.jsx
import React, { useEffect, useState } from 'react'
import api from '../lib/api.js'
import CourseCard from '../components/CourseCard.jsx'

export default function Dashboard() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get('/api/enrollments/me/courses')
      .then((res) => setCourses(res.data.items || []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">My Courses</h1>
      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : courses.length === 0 ? (
        <p className="text-gray-500">You are not enrolled in any courses yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((c) => <CourseCard key={c.id} course={c} />)}
      </div>
      )}
    </div>
  )
}