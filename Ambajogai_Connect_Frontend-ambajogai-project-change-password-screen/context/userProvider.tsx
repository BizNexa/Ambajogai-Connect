import { useState, ReactNode } from 'react';
import { UserContext } from './userContext';
const UserProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState({
        user: {
            name: "",
            email: "",
            profile_image: "",
            email_verified_at: "",
            created_at: "",
            updated_at: "",
        },
        token: "",
    });

    return (
        <UserContext.Provider value={{ user, setUser }}>
            {children}
        </UserContext.Provider>
    );
};

export default UserProvider;