import { createContext,type ReactNode, useContext, useState } from "react";

const AuthContext = createContext<any>(null)

export function AuthProvider({children}: { children: ReactNode }){
    const [token, setTokenState] = useState<string| null>(localStorage.getItem("token"));
    const setToken = (t: string) =>{
        setTokenState(t);
        localStorage.setItem("token",t)
    };

    const logout =()=>{
        setTokenState(null)
        localStorage.removeItem("token")
    }


    return (
        <AuthContext.Provider value={{token, setToken, logout}}>
            {children}
        </AuthContext.Provider>
    )
}


export function useAuth(){
    const ctx = useContext(AuthContext);
    return ctx;
}