"use client"; 
import  {useEffect, useState} from "react";
import ExercisePicker from "@/app/components/ExercisePicker"; 

export default function EditWorkoutForm({ id }: { id: string }) {

    const [name, setName] = useState<string>(""); 
    const [label, setLabel] = useState<string>(""); 
    const [error, setError] = useState<string>(""); 
    const [isLoading, setIsLoading] = useState(false); 
    const [isSaving, setIsSaving] = useState(false); 
    const [isUpdating, setIsUpdating] = useState(false); ;
    const [exercises, setExercises] = useState<{id:number; name:string}[]>([]); 
    const [availableExercises, setAvailableExercises] = useState<{id:number, name:string}[]>([]);  
    const [selectedExercises, setSelectedExercises] = useState<any[]>([])
    const [originalExercises, setOriginalExercises] = useState<{id:number; name:string}[]>([]); 

    function toggleSelectedExercises(exercise: any) {
        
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

    const fetchExerciseLirary = async() => {

        setError(""); 
        setIsLoading(true); 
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
            setIsLoading(false); 
        }

    }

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
            setExercises(data.exercises ?? []); 
            setOriginalExercises(data.exercises ?? []); 
        } catch {
            setError("Cannot retrieve data"); 
        } finally {
            setIsLoading(false); 
        }
    }

    const handleSave = async()=> {
        setError(""); 
        try {
            if (name.trim().length === 0) {
                setError("Workout name is required"); 
                return; 
            }

            setIsSaving(true);
            
            // keep exercises currently on screen the weren't in the original saved list 
            const exercisesToAdd = exercises.filter(
                (exercise) => 
                    !originalExercises.some(
                        (original)=>original.id === exercise.id
                    )
            )
            
            // keep originally saved exercises that are no longer on screen 
            const exercisesToRemove = originalExercises.filter(
                (original)=> 
                    !exercises.some((exercises)=> exercises.id === original.id)
            )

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
    },[id])

    useEffect(()=> {
        fetchExerciseLirary(); 
    },[])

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
                {error && <p> {error} </p>}
               
                <form onSubmit={(e)=> e.preventDefault()} className="flex flex-col gap-2">
                    <div className="flex items-center gap-3 ">
                        <label htmlFor="workout-name" className="font-semibold shrink-0 text-sm text-zinc-300 w-28"> 
                            Workout Name
                        </label>
                        <input
                        id="workout-name"
                        className="border rounded-lg border-white/10 min-w-0 flex-1 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-green-500 placeholder:text-zinc-600"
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
                        <button className="border rounded-3xl text-xs text-zinc-300 border-zinc-600 px-1.5 py-1 hover:border-zinc-400"  type="button" onClick={()=> handleRemoveExercise(exercise.id)}> DELETE</button>
                        </li>
                       
                    ))}
                </ul>

                {/* <p> {availableExercises.length}</p> */}
                <div className="pt-3">
                    <ExercisePicker 
                        exercises={unassignedExercises}
                        selectedExercises={selectedExercises}
                        fetchExercises={fetchExerciseLirary}
                        toggleSelectedExercises={toggleSelectedExercises}
                    />
                </div>

                <button className="hover:border-zinc-500 font-semibold text-sm border border-zinc-600 rounded-lg p-1" type="button" disabled={isUpdating || isSaving || selectedExercises.length===0} onClick={handleAddExercises}>
                    Add Exercise
                </button>

                <button className="hover:border-zinc-500 font-semibold text-sm border border-zinc-600 rounded-lg p-1" type="button" onClick={handleSave} disabled={isLoading || isSaving}> {isSaving ? "Saving..." : "Save Changes"} </button>

            </div>
        </main>

    )

}