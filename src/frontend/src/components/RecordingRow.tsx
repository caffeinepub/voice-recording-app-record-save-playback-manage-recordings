import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Play,
  Pause,
  Download,
  Trash2,
  Edit2,
  Check,
  X,
  MoreVertical,
  Upload,
  Loader2,
} from 'lucide-react';
import { formatBytes, formatDuration } from '../utils/audio';
import { downloadRecording } from '../utils/download';
import type { LocalRecording } from '../App';
import type { Metadata } from '../backend';

interface RecordingRowProps {
  recording: LocalRecording | Metadata;
  onDelete: () => void;
  onRename: (newName: string) => void;
  onSaveToBackend?: () => void;
  isSaving?: boolean;
  isLocal: boolean;
}

function isLocalRecording(recording: LocalRecording | Metadata): recording is LocalRecording {
  return 'blob' in recording && recording.blob instanceof Blob;
}

export default function RecordingRow({
  recording,
  onDelete,
  onRename,
  onSaveToBackend,
  isSaving,
  isLocal,
}: RecordingRowProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(recording.name);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (isLocalRecording(recording)) {
      const url = URL.createObjectURL(recording.blob);
      setAudioUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      // Backend recording with Uint8Array
      const blob = new Blob([new Uint8Array(recording.blob)], { type: recording.mimeType });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [recording]);

  const handlePlayPause = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const handleRename = () => {
    if (editName.trim() && editName !== recording.name) {
      onRename(editName.trim());
    }
    setIsEditing(false);
  };

  const handleDownload = () => {
    if (isLocalRecording(recording)) {
      downloadRecording(recording.blob, recording.name, recording.mimeType);
    } else {
      const blob = new Blob([new Uint8Array(recording.blob)], { type: recording.mimeType });
      downloadRecording(blob, recording.name, recording.mimeType);
    }
  };

  const createdAt = isLocalRecording(recording)
    ? recording.createdAt
    : new Date(Number(recording.createdAt) / 1000000);

  const sizeBytes = isLocalRecording(recording)
    ? recording.blob.size
    : Number(recording.sizeBytes);

  return (
    <Card className="p-4">
      <div className="flex items-center gap-4">
        {/* Play/Pause Button */}
        <Button
          onClick={handlePlayPause}
          variant="outline"
          size="icon"
          className="shrink-0"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4" />
          )}
        </Button>

        {/* Recording Info */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRename();
                  if (e.key === 'Escape') {
                    setEditName(recording.name);
                    setIsEditing(false);
                  }
                }}
                className="flex-1 px-2 py-1 border border-input rounded bg-background text-sm"
                autoFocus
              />
              <Button
                onClick={handleRename}
                variant="ghost"
                size="icon"
                className="h-8 w-8"
              >
                <Check className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => {
                  setEditName(recording.name);
                  setIsEditing(false);
                }}
                variant="ghost"
                size="icon"
                className="h-8 w-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <>
              <h3 className="font-medium text-foreground truncate">
                {recording.name}
              </h3>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                <span>{createdAt.toLocaleString()}</span>
                <span>•</span>
                <span>{formatBytes(sizeBytes)}</span>
                {isLocalRecording(recording) && recording.duration && (
                  <>
                    <span>•</span>
                    <span>{formatDuration(recording.duration)}</span>
                  </>
                )}
              </div>
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {isLocal && onSaveToBackend && (
            <Button
              onClick={onSaveToBackend}
              variant="outline"
              size="sm"
              className="gap-2"
              disabled={isSaving}
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              Save
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setIsEditing(true)}>
                <Edit2 className="w-4 h-4 mr-2" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" />
                Download
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={onDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Hidden Audio Element */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={handleAudioEnded}
          className="hidden"
        />
      )}
    </Card>
  );
}
