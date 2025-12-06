import { useState, useRef, useEffect } from 'react';
import cameraIcon from './assets/cameraicon.svg';
import './styles/WebcamFeed.css';

function WebcamFeed() {
  const [isCameraOn, setIsCameraOn] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCameraOn(true);
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      alert('Failed to access camera');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
  };

  const toggleCamera = () => {
    if (isCameraOn) {
      stopCamera();
    } else {
      startCamera();
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="webcam-container">
      {/* Header */}
      <div className="webcam-header">
        <div className="webcam-header-left">
          <img src={cameraIcon} alt="camera" className="webcam-icon" />
          <span className="webcam-title">Your Camera</span>
        </div>
        <div className="webcam-header-right">
          <button 
            onClick={toggleCamera}
            className={`webcam-toggle-btn ${isCameraOn ? 'active' : ''}`}
          >
            <img src={cameraIcon} alt="camera" className="webcam-btn-icon" />
          </button>
        </div>
      </div>

      {/* Video Container */}
      <div className="webcam-video-wrapper">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="webcam-video"
          style={{ display: isCameraOn ? 'block' : 'none' }}
        />
        
        {!isCameraOn && (
          <div className="webcam-placeholder">
            <div>User Video</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default WebcamFeed;