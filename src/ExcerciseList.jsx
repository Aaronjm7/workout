import { useState } from "react";

function ExcerciseList({excercises}){
    const [completed,setCompleted]= useState(
        excercises.map(()=>false)
    );
    const toggleCompleted=(index)=>{
        const updated= [...completed];
        updated[index]=!updated[index];
        setCompleted(updated);
    };
    return(
        <div>
            <h2>Today's Workout</h2>
            <ul>
             {excercises.map((excercise,index)=>(
                <li key={index}>
                    <input
                    type="checkbox"
                    checked={completed[index]}
                    onChange={()=>toggleCompleted(index)}
                    />
                    {excercise.name}-{excercise.sets} x{excercise.reps}
                </li>
             ))}   
            </ul>
        </div>
    );
}

export default ExcerciseList;
