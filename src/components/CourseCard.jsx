// frontend/src/components/CourseCard.jsx
import React from 'react'
import { Link } from 'react-router-dom'

export default function CourseCard({ course }) {
  return (
    <Link to={`/course/${course.id}`} className="block bg-white rounded-lg border hover:shadow-md transition">
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 line-clamp-2">{course.title}</h3>
        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{course.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm text-gray-500">{course.categories?.join(', ')}</span>
          <span className="text-sm font-semibold">${(course.price || 0).toFixed(2)}</span>
        </div>
        <div className="mt-2 flex items-center gap-2 text-sm">
          <span className="text-yellow-600">★ {course.rating ?? 0}</span>
          <span className="text-gray-400">({course.numReviews ?? 0})</span>
        </div>
      </div>
    </Link>
  )
}