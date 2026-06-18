import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

interface ThemeContextType {
    theme: "light" | "dark"
    toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | null>(null);


export function ThemeProvider({children}:{children:ReactNode}) {
    const savedTheme = localStorage.getItem("theme")
    //console.log(savedTheme)

    const [ theme, setTheme] = useState<"light"|"dark">(savedTheme === "dark" ? "dark" : "light")

    const toggleTheme=()=>{
        const nextTheme =  theme === "light" ? "dark" : "light"
        //console.log(nextTheme)
        setTheme(nextTheme)
        console.log(theme)
    }
    useEffect(()=>{
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme)
        console.log(theme)
    },[theme])

    return(
        <ThemeContext.Provider value={{theme, toggleTheme}}>
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme(){
    const ctx = useContext(ThemeContext);
    if(!ctx) {
        throw new Error("useTheme must be inside ThemeProvider")
    }
    return ctx;
}

























// const ThemeContext = createContext<ThemeContextType>({
//                                                         theme: "light",
//                                                         toggleTheme: () => {}
//                                                     });

// export function ThemeProvider({ children }: { children: ReactNode }) {

//     const savedTheme = localStorage.getItem("theme");
//     const [theme, setTheme] = useState<"light"| "dark">(savedTheme === "dark" ? "dark" : "light");

//     const toggleTheme=()=>{
//         const nextTheme = theme === "light" ? "dark" : "light";
//         setTheme(nextTheme);
//         localStorage.setItem("theme",nextTheme);
//     }

//     return(
//         <ThemeContext.Provider value={{theme, toggleTheme}}>
//             {children}
//         </ThemeContext.Provider>
//     )
// }

// export function useTheme(){
//     const ctx = useContext(ThemeContext);
//     if(!ctx) throw new Error("useTheme must be inside ThemeProvider");
//     return ctx;
// }


// import {
//   createContext, useContext,
//   useState, useEffect,
//   type ReactNode
// } from "react"

// interface ThemeContextType {
//   theme:       "light" | "dark"
//   toggleTheme: () => void
// }

// const ThemeContext = createContext<ThemeContextType | null>(null)

// export function ThemeProvider({ children }: { children: ReactNode }) {

//   // read saved theme from localStorage on first load
//   // if nothing saved → default to "light"
//   const [theme, setTheme] = useState<"light" | "dark">(
//     () => (localStorage.getItem("theme") as "light" | "dark") ?? "light"
//   )

//   // whenever theme changes → update <html data-theme="...">
//   // and save to localStorage
//   useEffect(() => {
//     document.documentElement.setAttribute("data-theme", theme)
//     localStorage.setItem("theme", theme)
//   }, [theme])

//   const toggleTheme = () => {
//     setTheme(prev => prev === "light" ? "dark" : "light")
//   }

//   return (
//     <ThemeContext.Provider value={{ theme, toggleTheme }}>
//       {children}
//     </ThemeContext.Provider>
//   )
// }

// export function useTheme() {
//   const ctx = useContext(ThemeContext)
//   if (!ctx) throw new Error("useTheme must be inside ThemeProvider")
//   return ctx
// }