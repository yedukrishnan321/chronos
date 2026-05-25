import { useEffect, useState } from "react";

export default function SuccessPage() {

    const [token, setToken] = useState<string | null>(null);
    // const [email, setEmail] = useState<string | null>(null);

    useEffect(() => {

        const params = new URLSearchParams(window.location.search);
        const jwttoken = params.get("token");

        //console.log("JWT from URL:", token);
        if(jwttoken) setToken(jwttoken);
    }, []);
    useEffect(()=>{
        if(token) {
            console.log(token)
            // load();
        }
    },[token])

    const get = (path:string)=>{
        fetch(`http://localhost:3000${path}`,{
            headers:{
                Authorization: `Bearer ${token}`
            }
        })
        .then(res=>res.json());
    }

    const load = async() =>{
        await fetch(`http://localhost:3000/projects/sync`,{
            method:"POST",
            headers:{
                Authorization: `Bearer ${token}`
            }
        })

        // cosnt staes
    }


    // useEffect(() => {

    //     if (appJwt) {
    //         const decoded: any = jwtDecode(appJwt);

    //         //console.log("DECODED:", decoded);

    //         setEmail(decoded.userDetails.emailAddress);
    //     }

    // }, [appJwt]);

    // // const getProjects = async () => {
    // //     if (!appJwt) {
    // //         console.log("JWT not ready");
    // //         return;
    // //     }
    // //     // // console.log("appJwt", appJwt)
    // //     // // const token = localStorage.getItem("appJwt"); // or state
    // //     // const res = await fetch("http://localhost:3000/projects", {
    // //     //     method: "GET",
    // //     //     headers: {
    // //     //         Authorization: `Bearer ${appJwt}`,
    // //     //     },
    // //     // });

    // //     // const data = await res.json();
    // //     // console.log(data);
    // // };

    return (
        <div>
            <h1>Login Success</h1>
            {/* <p>Email: {email}</p>
            <button onClick={getProjects} disabled={!appJwt}>click</button> */}
        </div>
    );
}