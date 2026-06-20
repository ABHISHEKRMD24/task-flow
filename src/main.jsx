import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './Login.jsx'
import SignUpPage from './Signup.jsx'
import Layout from './Layout.jsx'
import Dashboard from './Dashboard.jsx'
import TaskList from './TaskList.jsx'
import CreateTask from './CreateTask.jsx'
import TaskDetails from './TaskDetails.jsx'
import EditTask from './EditTask.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUpPage />} />

        {/* Protected routes — all wrapped in Layout (auth guard + sidebar) */}
        <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
        <Route path="/tasks" element={<Layout><TaskList /></Layout>} />
        <Route path="/tasks/:id" element={<Layout><TaskDetails /></Layout>} />
        <Route path="/tasks/:id/edit" element={<Layout><EditTask /></Layout>} />
        <Route path="/create-task" element={<Layout><CreateTask /></Layout>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
