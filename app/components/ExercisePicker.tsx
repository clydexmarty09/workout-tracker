import type { Exercise } from "@/lib/types";

type ExercisePickerProps = {
    disabled?: boolean;
    exercises: Exercise[]; 
    selectedExercises:Exercise[]; 
    fetchExercises: ()=> void; 
    toggleSelectedExercises: (exercise: Exercise)=> void; 

}

export default function ExercisePicker({
    disabled = false, exercises, selectedExercises, fetchExercises, toggleSelectedExercises, }: ExercisePickerProps)
 {
    return (
         <div className="flex flex-col gap-3"> 
            <div className="flex items-center justify-between"> 
                <div> 
                    <p className="text-sm font-medium"> Choose exercises</p>
                    <p className="text-xs text-zinc-500"> {selectedExercises.length} selected </p>
                </div>

                <button 
                type="button"
                disabled={disabled}
                onClick={fetchExercises}
                className="rounded-full border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 transition hover:border-zinc-500"
                >
                    Load Exercises 
                </button>
            </div>

            {exercises.length === 0 && (
                <p className="rounded-xl border border-dashed border-white/10 p-4 text-center text-sm text-zinc-500"> Load exercises to choose from your library</p>
            )}

            {exercises.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {exercises.map((exercise)=> {
                        const selected = selectedExercises.some(
                            (item)=> item.id === exercise.id
                        ); 

                        return (
                            <button
                            key={exercise.id}
                            type="button"
                            disabled={disabled}
                            onClick={()=> toggleSelectedExercises(exercise)}
                            className = {
                                selected 
                                ? "rounded-full border border-green-500 bg-green-300 px-3 py-1.5 text-xs font-semibold text-black"
                                : "rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-300"
                            }
                            >
                                {exercise.name}
                            </button>
                        ); 
                    })}
                </div>
            )}
        </div>
    )
}