import Link from 'next/link';
import EditWorkoutForm from './editWorkoutForm'; 

export default async function editworkoutPage({ params } : { params : Promise<{ id:string }>;}) {


    const { id }  = await params; 

    return(
        <div> 
            <h1> Edit Workout </h1>
            <EditWorkoutForm id={id} />

        </div>
    )
 }