import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Mic, Square, Pause, Play, AlertCircle } from 'lucide-react';
import { useMediaRecorder } from '../hooks/useMediaRecorder';
import { useRecordingTimer } from '../hooks/useRecordingTimer';
import type { LocalRecording } from '../App';

interface RecorderPanelProps {
  onRecordingComplete: (recording: LocalRecording) => void;
}

export default function RecorderPanel({ onRecordingComplete }: RecorderPanelProps) {
  const {
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    state,
    error,
    mimeType,
  } = useMediaRecorder();

  const { formattedTime, reset: resetTimer } = useRecordingTimer(state);
  const [recordingName, setRecordingName] = useState('');

  const handleStart = async () => {
    resetTimer();
    await startRecording();
  };

  const handleStop = async () => {
    const audioBlob = await stopRecording();
    if (audioBlob) {
      const recording: LocalRecording = {
        id: `local-${Date.now()}`,
        name: recordingName || `Recording ${new Date().toLocaleString()}`,
        blob: audioBlob,
        mimeType: mimeType || 'audio/webm',
        createdAt: new Date(),
      };
      onRecordingComplete(recording);
      setRecordingName('');
      resetTimer();
    }
  };

  const isRecording = state === 'recording';
  const isPaused = state === 'paused';
  const isInactive = state === 'inactive';

  return (
    <div className="space-y-6">
      {/* Hero Image */}
      <div className="w-full rounded-lg overflow-hidden shadow-sm">
        <img
          src="/assets/generated/voice-hero.dim_1200x400.png"
          alt="Voice Recording"
          className="w-full h-auto object-cover"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-accent" />
            Record Audio
          </CardTitle>
          <CardDescription>
            Start recording your voice or any audio from your microphone
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Timer Display */}
          <div className="flex justify-center">
            <div className="text-center">
              <div className="text-5xl font-mono font-bold text-foreground mb-2">
                {formattedTime}
              </div>
              <div className="flex items-center justify-center gap-2">
                {isRecording && (
                  <>
                    <div className="w-3 h-3 bg-destructive rounded-full recording-pulse" />
                    <span className="text-sm text-muted-foreground">Recording</span>
                  </>
                )}
                {isPaused && (
                  <span className="text-sm text-muted-foreground">Paused</span>
                )}
              </div>
            </div>
          </div>

          {/* Recording Name Input */}
          {isInactive && (
            <div className="space-y-2">
              <label htmlFor="recording-name" className="text-sm font-medium text-foreground">
                Recording Name (optional)
              </label>
              <input
                id="recording-name"
                type="text"
                value={recordingName}
                onChange={(e) => setRecordingName(e.target.value)}
                placeholder="Enter a name for your recording"
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          )}

          {/* Control Buttons */}
          <div className="flex justify-center gap-3">
            {isInactive && (
              <Button
                onClick={handleStart}
                size="lg"
                className="gap-2 px-8"
              >
                <Mic className="w-5 h-5" />
                Start Recording
              </Button>
            )}

            {(isRecording || isPaused) && (
              <>
                {isRecording ? (
                  <Button
                    onClick={pauseRecording}
                    variant="secondary"
                    size="lg"
                    className="gap-2"
                  >
                    <Pause className="w-5 h-5" />
                    Pause
                  </Button>
                ) : (
                  <Button
                    onClick={resumeRecording}
                    variant="secondary"
                    size="lg"
                    className="gap-2"
                  >
                    <Play className="w-5 h-5" />
                    Resume
                  </Button>
                )}
                <Button
                  onClick={handleStop}
                  variant="destructive"
                  size="lg"
                  className="gap-2"
                >
                  <Square className="w-5 h-5" />
                  Stop
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
