import { useState, useEffect } from 'react';
import type { User } from '../api';
import { getMe, clearToken } from '../api';
import { useNavigate } from 'react-router-dom';

export function useAuth() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        checkUser();
    }, []);

    async function checkUser() {
        try {
            const userData = await getMe();
            setUser(userData);
        } catch (e) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }

    async function logout() {
        clearToken();
        setUser(null);
        navigate('/login');
    }

    return { user, loading, checkUser, logout };
}
