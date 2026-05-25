import { useEffect, useState } from "react"
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "./SuccessPage.css"

export default function SuccessPage(){

    const [status, setStatus] = useState("connecting to jira...");

    const { setToken } = useAuth();
    const navigate = useNavigate()

    useEffect(()=>{
        const params = new URLSearchParams(window.location.search);
        const t = params.get("token");

        //console.log(t);
        if (!t) {
            navigate("/login")
            return;
        }
        setToken(t);
        setStatus("Syncing your Jira projects...")


        api.post("/projects/sync")
        .then((res)=>{
            //console.log("sync data : " , res.data)
            setStatus("done .... Redirecting...")
            navigate("/overview")
        })
        .catch((err)=>{
            console.log(err)
            setStatus("sync failed")
            navigate("/login")
        })
    },[])

    return(
        <div className="success-wrapper">
            <div className="success-spinner">
                <h2>success page </h2>
                <p className="success-text">{status}</p>
            </div>
        </div>
    )
}