// src/pages/VideoPose.jsx

import { useState, useRef, useEffect } from 'react';
import { Pose } from '@mediapipe/pose';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';
import { POSE_CONNECTIONS } from '@mediapipe/pose';
import uploadIcon from './assets/upload.svg';
import './styles/VideoPose.css';

function VideoPose() {
  const [videoFile, setVideoFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [angles, setAngles] = useState({});
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const poseRef = useRef(null);
  const animationRef = useRef(null);

  // Initialize MediaPipe Pose
  useEffect(() => {
    const pose = new Pose({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
      }
    });

    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      enableSegmentation: false,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });

    pose.onResults(onResults);
    poseRef.current = pose;

    return () => {
      if (poseRef.current) {
        poseRef.current.close();
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [showOverlay]);

  // Calculate angle between three points
  function calculateAngle(a, b, c) {
    const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs(radians * 180.0 / Math.PI);
    if (angle > 180.0) {
      angle = 360 - angle;
    }
    return angle.toFixed(2);
  }

  // Calculate all joint angles
  function calculateJointAngles(landmarks) {
    if (!landmarks || landmarks.length < 33) return {};

    return {
      // Left arm angles
      leftShoulder: calculateAngle(landmarks[23], landmarks[11], landmarks[13]),
      leftElbow: calculateAngle(landmarks[11], landmarks[13], landmarks[15]),
      leftWrist: calculateAngle(landmarks[13], landmarks[15], landmarks[19]),
      
      // Right arm angles
      rightShoulder: calculateAngle(landmarks[24], landmarks[12], landmarks[14]),
      rightElbow: calculateAngle(landmarks[12], landmarks[14], landmarks[16]),
      rightWrist: calculateAngle(landmarks[14], landmarks[16], landmarks[20]),
      
      // Left leg angles
      leftHip: calculateAngle(landmarks[11], landmarks[23], landmarks[25]),
      leftKnee: calculateAngle(landmarks[23], landmarks[25], landmarks[27]),
      leftAnkle: calculateAngle(landmarks[25], landmarks[27], landmarks[31]),
      
      // Right leg angles
      rightHip: calculateAngle(landmarks[12], landmarks[24], landmarks[26]),
      rightKnee: calculateAngle(landmarks[24], landmarks[26], landmarks[28]),
      rightAnkle: calculateAngle(landmarks[26], landmarks[28], landmarks[32]),
      
      // Spine angles
      leftSpine: calculateAngle(landmarks[11], landmarks[23], landmarks[25]),
      rightSpine: calculateAngle(landmarks[12], landmarks[24], landmarks[26]),
      neck: calculateAngle(landmarks[11], landmarks[0], landmarks[12])
    };
  }

  // Handle pose detection results
  function onResults(results) {
    if (!canvasRef.current || !videoRef.current) return;

    const canvasCtx = canvasRef.current.getContext('2d');
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;

    // Clear canvas
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

    // Calculate and update angles
    if (results.poseLandmarks) 
      {
      const jointAngles = calculateJointAngles(results.poseLandmarks);
      setAngles(jointAngles);
    }

    // Draw pose overlay if enabled
    if (showOverlay && results.poseLandmarks) {
      drawConnectors(canvasCtx, results.poseLandmarks, POSE_CONNECTIONS, {
        color: '#00FF00',
        lineWidth: 4
      });
      drawLandmarks(canvasCtx, results.poseLandmarks, {
        color: '#FF0000',
        lineWidth: 2,
        radius: 6
      });
    }

    canvasCtx.restore();
  }

  // Handle video file upload
  function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('video/')) {
      const url = URL.createObjectURL(file);
      setVideoFile(url);
      setIsProcessing(false);
      setIsPlaying(false);
    } else {
      alert('Please select a valid video file');
    }
  }

  // Process video frames
  async function detectPose() {
    if (videoRef.current && !videoRef.current.paused && !videoRef.current.ended && poseRef.current) {
      await poseRef.current.send({ image: videoRef.current });
      animationRef.current = requestAnimationFrame(detectPose);
    } else {
      setIsProcessing(false);
      setIsPlaying(false);
    }
  }

  // Handle video events
  function handleVideoPlay() {
    setIsPlaying(true);
    setIsProcessing(true);
    detectPose();
  }

  function handleVideoPause() {
    setIsPlaying(false);
    setIsProcessing(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
  }

  // Toggle overlay
  function toggleOverlay() {
    setShowOverlay(!showOverlay);
  }

  return (
    <div className="video-pose-container">
      <div className="upload-section">
        <label htmlFor="video-upload" className="upload-label">
          <img src={uploadIcon} alt="upload" style={{ width: '16px', height: '16px', marginRight: '8px' }} />
          Choose Video
        </label>
        <input
          id="video-upload"
          type="file"
          accept="video/*"
          onChange={handleFileUpload}
          className="file-input"
        />
        {videoFile && (
          <button 
            onClick={toggleOverlay} 
            className={`control-btn ${showOverlay ? 'active' : ''}`}
          >
            {showOverlay ? '👁 Hide Overlay' : '👁 Show Overlay'}
          </button>
        )}
      </div>

      <div className="video-section">
        <div className="canvas-container">
          {videoFile ? (
            <>
              <video
                ref={videoRef}
                src={videoFile}
                className="video-element"
                controls
                onPlay={handleVideoPlay}
                onPause={handleVideoPause}
                onEnded={() => {
                  setIsPlaying(false);
                  setIsProcessing(false);
                }}
              />
              <canvas
                ref={canvasRef}
                className="output-canvas"
              />
            </>
          ) : (
            <div className="video-placeholder">
              <img src={uploadIcon} alt="upload" className="upload-icon" />
              <div className="upload-text">No video selected</div>
            </div>
          )}
        </div>

        <div className="angles-panel">
          <h3>Joint Angles (degrees)</h3>
          <pre className="angles-json">{JSON.stringify(angles, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}

export default VideoPose;