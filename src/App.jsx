// frontend/src/App.jsx
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import NavBar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import Browse from './pages/Browse.jsx'
import CourseDetail from './pages/CourseDetail.jsx'
import Auth from './pages/Auth.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Instructor from './pages/Instructor.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-1 container-px py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/course/:id" element={<CourseDetail />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/instructor" element={
            <ProtectedRoute roles={['instructor','admin']}>
              <Instructor />
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t bg-white">
        <div className="container-px py-8 text-sm text-gray-500 flex items-center justify-between">
          <span>© {new Date().getFullYear()} LearnX</span>
          <span>Built with React + Vite</span>
        </div>
      </footer>
    </div>
  )
}