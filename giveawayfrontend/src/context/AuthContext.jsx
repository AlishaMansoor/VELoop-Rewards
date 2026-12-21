import React from 'react'


export const AuthDataContext = React.createContext();

const AuthContext = ({ children }) => {
const serverUrl = import.meta.env.VITE_SERVER_URL;

    return (
        <AuthDataContext.Provider value={{ serverUrl }}>
            {children}
        </AuthDataContext.Provider>


    )
}

export default AuthContext
