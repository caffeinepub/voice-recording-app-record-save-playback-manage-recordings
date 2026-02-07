import { useState, useRef, useCallback } from 'react';

type RecorderState = 'inactive' | 'recording' | 'paused';

export function useMediaRecorder() {
  const [state, setState] = useState<RecorderState>('inactive');
  const [error, setError] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      
      // Check if MediaRecorder is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Your browser does not support audio recording. Please use a modern browser like Chrome, Firefox, or Edge.');
        return;
      }

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Determine the best supported mime type
      const types = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
        'audio/mp4',
      ];
      
      const supportedType = types.find((type) => MediaRecorder.isTypeSupported(type));
      
      if (!supportedType) {
        setError('No supported audio format found in your browser.');
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      setMimeType(supportedType);

      // Create MediaRecorder
      const recorder = new MediaRecorder(stream, { mimeType: supportedType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstart = () => {
        setState('recording');
      };

      recorder.onpause = () => {
        setState('paused');
      };

      recorder.onresume = () => {
        setState('recording');
      };

      recorder.onstop = () => {
        setState('inactive');
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
      };

      recorder.onerror = (event: Event) => {
        const errorEvent = event as ErrorEvent;
        setError(`Recording error: ${errorEvent.message || 'Unknown error'}`);
        setState('inactive');
      };

      recorder.start(1000); // Collect data every second
    } catch (err: any) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Microphone access denied. Please allow microphone access in your browser settings and try again.');
      } else if (err.name === 'NotFoundError') {
        setError('No microphone found. Please connect a microphone and try again.');
      } else {
        setError(`Failed to start recording: ${err.message || 'Unknown error'}`);
      }
      setState('inactive');
    }
  }, []);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && state === 'recording') {
      mediaRecorderRef.current.pause();
    }
  }, [state]);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && state === 'paused') {
      mediaRecorderRef.current.resume();
    }
  }, [state]);

  const stopRecording = useCallback((): Promise<Blob | null> => {
    return new Promise((resolve) => {
      if (!mediaRecorderRef.current) {
        resolve(null);
        return;
      }

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];
        setState('inactive');
        
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
        
        resolve(blob);
      };

      mediaRecorderRef.current.stop();
    });
  }, [mimeType]);

  return {
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    state,
    error,
    mimeType,
  };
}
