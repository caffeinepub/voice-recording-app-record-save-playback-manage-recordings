import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import AppShell from './components/AppShell';
import RecorderPanel from './components/RecorderPanel';
import RecordingsList from './components/RecordingsList';
import { useState } from 'react';

export interface LocalRecording {
  id: string;
  name: string;
  blob: Blob;
  mimeType: string;
  createdAt: Date;
  duration?: number;
}

function App() {
  const [localRecordings, setLocalRecordings] = useState<LocalRecording[]>([]);

  const handleRecordingComplete = (recording: LocalRecording) => {
    setLocalRecordings((prev) => [recording, ...prev]);
  };

  const handleDeleteLocal = (id: string) => {
    setLocalRecordings((prev) => prev.filter((r) => r.id !== id));
  };

  const handleRenameLocal = (id: string, newName: string) => {
    setLocalRecordings((prev) =>
      prev.map((r) => (r.id === id ? { ...r, name: newName } : r))
    );
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AppShell>
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <RecorderPanel onRecordingComplete={handleRecordingComplete} />
          <RecordingsList
            localRecordings={localRecordings}
            onDeleteLocal={handleDeleteLocal}
            onRenameLocal={handleRenameLocal}
            onRecordingSaved={(id) => handleDeleteLocal(id)}
          />
        </div>
      </AppShell>
      <Toaster />
    </ThemeProvider>
  );
}

export default App;
