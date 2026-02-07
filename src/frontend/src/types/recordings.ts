export interface LocalRecording {
  id: string;
  name: string;
  blob: Blob;
  mimeType: string;
  createdAt: Date;
  duration?: number;
}

export interface BackendRecording {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: bigint;
  blob: Uint8Array;
}
