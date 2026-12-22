import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Signup from './pages/Signup';
import Login from './pages/Login';
import GiveAway from './pages/GiveAway';
import GiveawayDetail from './pages/GiveawayDetail';

import Navbar from './layout/Navbar';
import Footer from './layout/Footer';

function App() {
    return (
        <div className="min-h-screen bg-[#0b0a1a] text-slate-100 flex flex-col">

            <Navbar />

            <main className="flex-grow">
                <Routes>
                    <Route path="/" element={<Navigate to="/giveaway" replace />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/giveaway" element={<GiveAway />} />
                    <Route path="/giveaway/:id" element={<GiveawayDetail />} />
                </Routes>
            </main>

            <Footer />

        </div>
    );
}

export default App;

