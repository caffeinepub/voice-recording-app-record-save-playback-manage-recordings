import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Music, AlertCircle, Loader2 } from 'lucide-react';
import RecordingRow from './RecordingRow';
import AccessGate from './AccessGate';
import { useBackendRecordings } from '../hooks/useBackendRecordings';
import type { LocalRecording } from '../App';

interface RecordingsListProps {
  localRecordings: LocalRecording[];
  onDeleteLocal: (id: string) => void;
  onRenameLocal: (id: string, newName: string) => void;
  onRecordingSaved: (id: string) => void;
}

export default function RecordingsList({
  localRecordings,
  onDeleteLocal,
  onRenameLocal,
  onRecordingSaved,
}: RecordingsListProps) {
  const {
    recordings: backendRecordings,
    isLoading,
    error,
    saveRecording,
    renameRecording,
    deleteRecording,
    isSaving,
  } = useBackendRecordings();

  const handleSaveToBackend = async (recording: LocalRecording) => {
    const success = await saveRecording(recording);
    if (success) {
      onRecordingSaved(recording.id);
    }
  };

  if (localRecordings.length === 0 && backendRecordings.length === 0 && !isLoading) {
    return null;
  }

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Music className="w-5 h-5 text-accent" />
          Your Recordings
        </CardTitle>
        <CardDescription>
          Manage your recorded audio files
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="local" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="local">
              Local ({localRecordings.length})
            </TabsTrigger>
            <TabsTrigger value="saved">
              Saved ({backendRecordings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="local" className="space-y-4 mt-6">
            {localRecordings.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No local recordings yet. Start recording to create one!
              </div>
            ) : (
              <div className="space-y-3">
                {localRecordings.map((recording) => (
                  <RecordingRow
                    key={recording.id}
                    recording={recording}
                    onDelete={() => onDeleteLocal(recording.id)}
                    onRename={(newName) => onRenameLocal(recording.id, newName)}
                    onSaveToBackend={() => handleSaveToBackend(recording)}
                    isSaving={isSaving}
                    isLocal
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="saved" className="space-y-4 mt-6">
            <AccessGate>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : error ? (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : backendRecordings.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No saved recordings yet. Save a local recording to see it here!
                </div>
              ) : (
                <div className="space-y-3">
                  {backendRecordings.map((recording) => (
                    <RecordingRow
                      key={recording.id}
                      recording={recording}
                      onDelete={() => deleteRecording(recording.id)}
                      onRename={(newName) => renameRecording(recording.id, newName)}
                      isLocal={false}
                    />
                  ))}
                </div>
              )}
            </AccessGate>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
