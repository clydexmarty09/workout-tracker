"use client"; 
import  {useEffect, useState} from "react"; 

export default function EditWorkoutForm({ id }: { id: string }) {

    const [name, setName] = useState<string>(""); 
    const [label, setLabel] = useState<string>(""); 
    const [error, setError] = useState<string>(""); 
    const [isLoading, setIsLoading] = useState(false); 
    const [isSaving, setIsSaving] = useState(false); 

    const fetchWorkout = async() => {
        setIsLoading(true); 
        setError("")
        try {
            const res = await fetch(`/api/workouts/${id}`)
            const data = await res.json(); 

            if (!res.ok) {
                setError(data.error || "Cannot fetch workout");
                return;  
            }
            setName(data.name); 
            setLabel(data.label ?? ""); 
        } catch {
            setError("Cannot retrieve data"); 
        } finally {
            setIsLoading(false); 
        }
    }

    useEffect(()=> {
        fetchWorkout(); 
    },[id])

    return (
        <div> 
            <p> Workout id: {id}</p>
            <p> Loading: {isLoading ? "yes" : "no"} </p>
            <p> Name: {name} </p>
            <p> Label: {label} </p>
            <p> Error: {error}</p>
        </div>

    )

}