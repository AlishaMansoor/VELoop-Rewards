import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import GiveAway from './pages/GiveAway.jsx'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AuthContext from './context/AuthContext.jsx'
import UserContext from './context/UserContext.jsx'
import GiveawayDetail from './pages/GiveawayDetail.jsx'
import Signup from './pages/Signup.jsx'
import Login from './pages/Login.jsx'

createRoot(document.getElementById('root')).render(
  
    <BrowserRouter>
      <AuthContext>
        <UserContext>
          <Routes>
            <Route path="/" element={<Navigate to="/giveaway" replace />} />
            <Route path='/signup' element={<Signup />} />
            <Route path='/login' element={<Login />} />
            <Route path='/giveaway' element={<GiveAway />} />
            <Route path='/giveaway/:id' element={<GiveawayDetail />} />
          </Routes>
        </UserContext>
      </AuthContext>
    </BrowserRouter>,
)
