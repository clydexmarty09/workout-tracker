import Link from 'next/link';
import EditWorkoutForm from './editWorkoutForm'; 

export default async function editworkoutPage({ params } : { params : Promise<{ id:string }>;}) {


    const { id }  = await params; 

    return(
        <div className="min-h-screen bg-black text-white"> 
            <h1 className="font-semibold"> Edit Workout </h1>
            <EditWorkoutForm id={id} />

        </div>
    )
 }