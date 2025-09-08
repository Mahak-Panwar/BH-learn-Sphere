// frontend/src/pages/CourseDetail.jsx
import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../lib/api.js'
import { useAuth } from '../state/AuthContext.jsx'

export default function CourseDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)
  const [reviews, setReviews] = useState([])
  const [myRating, setMyRating] = useState(0)
  const [myComment, setMyComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.get(`/api/courses/${id}`),
      api.get(`/api/reviews/${id}`)
    ])
      .then(([c, r]) => {
        setCourse(c.data)
        setReviews(r.data.items || [])
      })
      .finally(() => setLoading(false))
  }, [id])

  async function enroll() {
    setEnrolling(true)
    try {
      await api.post(`/api/enrollments/${id}`)
      alert('Enrolled successfully')
    } catch (e) {
      alert(e?.response?.data?.error || 'Failed to enroll')
    } finally {
      setEnrolling(false)
    }
  }

  async function submitReview() {
    setSubmittingReview(true)
    try {
      await api.post(`/api/reviews/${id}`, { rating: myRating, comment: myComment })
      const updated = await api.get(`/api/reviews/${id}`)
      setReviews(updated.data.items || [])
      setMyRating(0)
      setMyComment('')
    } catch (e) {
      alert(e?.response?.data?.error || 'Failed to submit review')
    } finally {
      setSubmittingReview(false)
    }
  }

  if (loading) return <p className="text-gray-500">Loading...</p>
  if (!course) return <p className="text-gray-500">Course not found.</p>

  return (
    <div className="space-y-8">
      <div className="bg-white border rounded-lg p-6">
        <h1 className="text-2xl font-bold">{course.title}</h1>
        <p className="text-gray-600 mt-2">{course.description}</p>
        <div className="mt-3 flex items-center gap-4 text-sm">
          <span className="text-yellow-600">★ {course.rating ?? 0}</span>
          <span className="text-gray-400">({course.numReviews ?? 0} reviews)</span>
          <span className="text-gray-600">${(course.price || 0).toFixed(2)}</span>
        </div>
        <div className="mt-4">
          {user ? (
            <button
              onClick={enroll}
              disabled={enrolling}
              className="px-4 py-2 rounded bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {enrolling ? 'Enrolling...' : 'Enroll Now'}
            </button>
          ) : (
            <p className="text-sm text-gray-600">Sign in to enroll.</p>
          )}
        </div>
      </div>

      <div className="bg-white border rounded-lg p-6 space-y-3">
        <h2 className="text-lg font-semibold">Syllabus</h2>
        <div className="space-y-2">
          {(course.sections || []).map((s, idx) => (
            <div key={idx} className="border rounded p-3">
              <div className="font-medium">{s.title}</div>
              <ul className="list-disc pl-5 text-sm text-gray-600">
                {(s.lectures || []).map((l, i) => <li key={i}>{l}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-semibold">Reviews</h2>
        {reviews.length === 0 ? (
          <p className="text-gray-500">No reviews yet.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="border rounded p-3">
                <div className="text-sm text-gray-600">Rating: {r.rating} / 5</div>
                <div className="text-gray-800">{r.comment}</div>
                <div className="text-xs text-gray-500 mt-1">{new Date(r.createdAt).toLocaleString()}</div>
              </div>
            ))}
          </div>
        )}

        {user && (
          <div className="border-t pt-4 space-y-3">
            <div className="flex items-center gap-3">
              <label className="text-sm">Your Rating</label>
              <select
                value={myRating}
                onChange={(e) => setMyRating(Number(e.target.value))}
                className="border rounded px-2 py-1"
              >
                <option value="0">Select</option>
                {[1,2,3,4,5].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <textarea
              value={myComment}
              onChange={(e) => setMyComment(e.target.value)}
              placeholder="Write your review..."
              className="w-full border rounded px-3 py-2"
              rows="3"
            />
            <button
              onClick={submitReview}
              disabled={submittingReview || myRating === 0}
              className="px-4 py-2 rounded bg-gray-900 text-white disabled:opacity-60"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}