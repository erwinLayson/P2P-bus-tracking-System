import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { fetchAPI } from "../api/fetchAPI";

// Components
import { Button } from "../components";

export default function FrontPages() {
  const [position, setPosition] = useState(null);

  const handleStart = async () => {
    if(!position) return
    
  }

  useEffect(() => {
    (async () => {
      const response = await fetchAPI("http://localhost:3000/drivers/location");
      setPosition(response);
      
    })()
  }, [])

  return (
    <div className="w-full h-full text-gray-300 flex flex-col p-10 gap-10">
      <h1 className="w-full text-center text-4xl font-bold font-mono">
        Welcome to Bus tracking system
      </h1>

      <div className="w-full h-screen flex justify-center items-center">
        <Button label="Start Now" onClick={handleStart} />
      </div>
    </div>
  );
}
