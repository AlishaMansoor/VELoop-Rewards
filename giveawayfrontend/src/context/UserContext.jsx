import { useEffect, useState, useContext, createContext } from 'react'
import { AuthDataContext } from './AuthContext.jsx';
import axios from 'axios';

export const UserDataContext = createContext();//the context object which will be used by other components to access user data and setUserData function

const UserContext = ({ children }) => {//the actual component of this file which will wrap the entire app and provide user data to all components through context
   
    let { serverUrl } = useContext(AuthDataContext);
    let [UserData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true); 

    const getcurrUser = async () => {
        try {
            const result = await axios.get(serverUrl+"/api/auth/me", { withCredentials: true });
            console.log("Current user data fetched from backend:", result.data.user);
            setUserData(result.data.user);
        } catch (e) {
            setUserData(null);
            console.log("Error fetching current user data:", e);
            console.error(e.response?.data?.message);
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        getcurrUser();
    }, []);

    return (
        <div>
            <UserDataContext.Provider value={{ UserData, setUserData, loading }}>
                {children}
            </UserDataContext.Provider>
        </div>
    )
}

export default UserContext