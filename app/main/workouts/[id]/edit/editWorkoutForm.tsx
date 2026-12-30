"use client"; 
import  {useCallback, useEffect, useState} from "react";
import type { Exercise } from "@/lib/types";
import ExercisePicker from "@/app/components/ExercisePicker"; 

export default function EditWorkoutForm({ id }: { id: string }) {

    const [name, setName] = useState<string>(""); 
    const [label, setLabel] = useState<string>(""); 
    const [error, setError] = useState<string>(""); 
    const [isLoading, setIsLoading] = useState(true);
    const [isLibraryLoading, setIsLibraryLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false); 
    const [exercises, setExercises] = useState<Exercise[]>([]);
    const [availableExercises, setAvailableExercises] = useState<Exercise[]>([]);
    const [selectedExercises, setSelectedExercises] = useState<Exercise[]>([])
    
    // update 12/30 
    const [successMsg, setsSuccessMsg] = useState<string>(""); 

    function toggleSelectedExercises(exercise: Exercise) {
        
        setSelectedExercises((prev)=> {
            const exists = prev.some((item)=> item.id === exercise.id); 

            if(exists) {
                return prev.filter((item)=> item.id !== exercise.id); 
            }

            return [...prev, exercise]; 
        }); 
    }

    const handleAddExercises = ()=> {

        setError("");
        if (selectedExercises.length===0) {
            return; 
        } 

        setExercises((currentExercises)=> [
            ...currentExercises, ...selectedExercises
        ]); 

        setSelectedExercises([]); 
        
    }

    const fetchExerciseLibrary = useCallback(async() => {

        setError(""); 
        setIsLibraryLoading(true);
        try {
            const res = await fetch(`/api/exercises`); 
            const data = await res.json(); 
            
            if(!res.ok) {
                setError(data.error || "Cannot fetch exercises"); 
                return; 
            }

            setAvailableExercises(data); 
        } catch {
            setError("Cannot fetch exercises"); 
        } finally {
            setIsLibraryLoading(false);
        }

    }, []);

    const fetchWorkout = useCallback(async() => {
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
            setExercises(data.exercises ?? []); 
        } catch {
            setError("Cannot retrieve data"); 
        } finally {
            setIsLoading(false); 
        }
    }, [id]);

    const handleSave = async()=> {
        setsSuccessMsg(""); 
        setError(""); 
        try {
            if (name.trim().length === 0) {
                setError("Workout name is required"); 
                return; 
            }

            setIsSaving(true);
            
            const res = await fetch(`/api/workouts/${id}`, 
                {
                    method: "PATCH", 
                    headers: { "Content-Type": "application/json"}, 
                    body: JSON.stringify({name: name.trim(), label, exerciseIds:exercises.map((exercise)=> exercise.id)})
                }
            )
            const data = await res.json(); 
            if(!res.ok) {
                setError(data.error || "Cannot save changes"); 
                return; 
            }

            setsSuccessMsg("Changes Saved."); 

        } catch {
            setError("Cannot save changes"); 
        } finally {
            setIsSaving(false); 
        }
    }
    
    const handleRemoveExercise = (exerciseId:number) => {
       
        setError(""); 
    
        setExercises((currentExercises)=> 
            currentExercises.filter((exercise)=> exercise.id !== exerciseId)
        );
    }

    useEffect(()=> {
        fetchWorkout(); 
    },[fetchWorkout])

    useEffect(()=> {
        fetchExerciseLibrary();
    },[fetchExerciseLibrary])

    const unassignedExercises = availableExercises.filter(
        (exercise)=> !exercises.some(
            (existing) => existing.id===exercise.id
        )
    ); 


    return (

        <main>
             <h1 className="font-bold text-xl text-center p-4"> Edit Workout </h1>
            <div className="flex flex-col mx-auto max-w-md gap-4 p-4 pb-28 bg-zinc-950 border border-white/10 rounded-2xl"> 
                {isLoading && <p> Loading... </p>}
                {isLibraryLoading && <p>Loading exercise library...</p>}
                {error && <p> {error} </p>}
               
                <form onSubmit={(e)=> e.preventDefault()} className="flex flex-col gap-2">
                    <div className="flex items-center gap-3 ">
                        <label htmlFor="workout-name" className="font-semibold shrink-0 text-sm text-zinc-300 w-28"> 
                            Workout Name
                        </label>
                        <input
                        id="workout-name"
                        className="border rounded-lg border-white/10 min-w-0 flex-1 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-green-500 placeholder:text-zinc-600"
                        disabled={isLoading || isSaving}
                    value={name}
                        placeholder="Edit Name"
                        type="text"
                        onChange={(e)=> setName(e.target.value)}
                        > 
                        </input>
                    </div> 
                    <div className="flex gap-3 items-center">
                        <label htmlFor="workout-label" className="font-semibold shrink-0 text-sm text-zinc-300 w-28"> 
                            Workout Label 
                        </label>
                        <input
                        id="workout-label"
                        className="border rounded-lg border-white/10 min-w-0 flex-1 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-green-500 placeholder:text-zinc-600"
                        disabled={isLoading || isSaving}
                    value={label}
                        placeholder="Edit Label"
                        type="text"
                        onChange={(e)=> setLabel(e.target.value)}
                        > 
                        </input>
                    </div>
                    
                </form>
                <h2 className="text-lg py-2"> CURRENT EXERCISES</h2>
                <ul className="text-sm flex flex-col gap-3"> 
                    {exercises.map((exercise)=> (
                    
                        <li key={exercise.id} className="text-zinc-300 flex items-center justify-between gap-3"> 
                            <span>{exercise.name}</span>
                        <button className="border rounded-3xl text-xs text-zinc-300 border-zinc-600 px-1.5 py-1 hover:border-zinc-400"  type="button" disabled={isLoading || isSaving} onClick={()=> handleRemoveExercise(exercise.id)}> DELETE</button>
                        </li>
                       
                    ))}
                </ul>

                <div className="pt-3">
                    <ExercisePicker 
                        exercises={unassignedExercises}
                        selectedExercises={selectedExercises}
                        fetchExercises={fetchExerciseLibrary}
                        toggleSelectedExercises={toggleSelectedExercises}
                        disabled={isLoading || isLibraryLoading || isSaving}
                    />
                </div>

                <button className="hover:border-zinc-500 font-semibold text-sm border border-zinc-600 rounded-lg p-1" type="button" disabled={isLoading || isLibraryLoading || isSaving || selectedExercises.length===0} onClick={handleAddExercises}>
                    Add Exercise
                </button>

                <button className="hover:border-zinc-500 font-semibold text-sm border border-zinc-600 rounded-lg p-1" type="button" onClick={handleSave} disabled={isLoading || isSaving}> {isSaving ? "Saving..." : "Save Changes"} </button>
                {successMsg && <p className="text-green-400 text-sm text-center"> {successMsg} </p>}

            </div>
        </main>

    )

}