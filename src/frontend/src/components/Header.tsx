import { Mic } from 'lucide-react';
import AuthButton from './AuthButton';

export default function Header() {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/voice-logo.dim_512x512.png"
              alt="Voice Recorder Logo"
              className="w-10 h-10 object-contain"
            />
            <div>
              <h1 className="text-xl font-semibold text-foreground">Voice Recorder</h1>
              <p className="text-xs text-muted-foreground">Record, save, and manage your audio</p>
            </div>
          </div>
          <AuthButton />
        </div>
      </div>
    </header>
  );
}
