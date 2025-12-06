import { useEffect, useRef, useState } from "react";
import {
  FilesetResolver,
  GestureRecognizer
} from "@mediapipe/tasks-vision";

function GestureControl({ onPlay, onPause, onToggleOverlay, onNextRep }) {
  const videoRef = useRef(null);
  const gestureRecognizerRef = useRef(null);
  const runningRef = useRef(false);
  const [gesture, setGesture] = useState("No gesture detected");

  // Load model + start webcam
  useEffect(() => {
    async function init() {
      // Load WASM + model
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );

      gestureRecognizerRef.current = await GestureRecognizer.createFromOptions(
        vision,
        {
          baseOptions: {
            modelAssetPath: "/gesture_recognizer.task", // from public folder
          },
          runningMode: "VIDEO",
        }
      );

      // Start webcam
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      videoRef.current.srcObject = stream;

      videoRef.current.onloadeddata = () => {
        runningRef.current = true;
        detectGesture();
      };
    }

    init();

    return () => {
      runningRef.current = false;
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Main detection loop
  async function detectGesture() {
    if (!runningRef.current) return;

    const recognizer = gestureRecognizerRef.current;
    const video = videoRef.current;
    if (!recognizer || !video) return;

    const now = Date.now();
    const result = recognizer.recognizeForVideo(video, now);

    if (result?.gestures?.length > 0) {
      const best = result.gestures[0][0]; // highest confidence gesture
      const label = best.categoryName;
      const confidence = Math.round(best.score * 100);

      setGesture(`${label} (${confidence}%)`);
      handleGestureAction(label);
    } else {
      setGesture("No gesture detected");
    }

    requestAnimationFrame(detectGesture);
  }

  // Map gesture → actions
  function handleGestureAction(label) {
    switch (label) {
      case "Thumb_Up":
        onPlay && onPlay();
        break;

      case "Closed_Fist":
        onPause && onPause();
        break;

      case "Open_Palm":
        onToggleOverlay && onToggleOverlay();
        break;

      case "Victory":
        onNextRep && onNextRep();
        break;

      case "Pointing_Up":
        console.log("Menu gesture detected");
        break;

      default:
        break;
    }
  }

  return (
    <div style={{ padding: "10px", textAlign: "center" }}>
      <h3>Hand Gesture Control</h3>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          width: "300px",
          borderRadius: "10px",
          marginBottom: "10px",
        }}
      />

      <div
        style={{
          fontSize: "18px",
          fontWeight: "bold",
          padding: "8px",
          background: "#222",
          color: "lime",
          borderRadius: "8px",
          display: "inline-block",
        }}
      >
        {gesture}
      </div>
    </div>
  );
}

export default GestureControl;
