import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const stored = localStorage.getItem('kanban_user');
        return stored ? JSON.parse(stored) : null;
    });

    const loginUser = (userData, token) => {
        localStorage.setItem('kanban_user', JSON.stringify(userData));
        localStorage.setItem('kanban_token', token);
        setUser(userData);
    };

    const logoutUser = () => {
        localStorage.removeItem('kanban_user');
        localStorage.removeItem('kanban_token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loginUser, logoutUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
