import { getFileExtension } from './audio';

export function downloadRecording(blob: Blob, name: string, mimeType: string): void {
  const extension = getFileExtension(mimeType);
  const fileName = name.endsWith(`.${extension}`) ? name : `${name}.${extension}`;
  
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up
  setTimeout(() => URL.revokeObjectURL(url), 100);
}
