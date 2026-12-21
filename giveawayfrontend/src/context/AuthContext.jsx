import React from 'react'


export const AuthDataContext = React.createContext();

const AuthContext = ({ children }) => {
const serverUrl = 'http://localhost:8080'

    return (
        <AuthDataContext.Provider value={{ serverUrl }}>
            {children}
        </AuthDataContext.Provider>


    )
}

export default AuthContext
