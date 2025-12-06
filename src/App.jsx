import WebcamFeed from "./WebcamFeed";
import VideoPose from "./Videopose";
function App() {
  const excercises =[
    {name :"Push Ups",sets:3,reps:12},
    {name :"Squats",sets:3,reps:15},
    {name: "Plank",sets: 3,reps:"30s"},
  ];

  return (
    <div>
      <h1>My Workout App</h1>
    <WebcamFeed/>
     <VideoPose/>
    </div>
       
  );
}

export default App
