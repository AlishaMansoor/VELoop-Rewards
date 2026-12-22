import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App';
import AuthContext from './context/AuthContext';
import UserContext from './context/UserContext';

import './index.css';

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
        <AuthContext>
            <UserContext>
                <App />
            </UserContext>
        </AuthContext>
    </BrowserRouter>
);