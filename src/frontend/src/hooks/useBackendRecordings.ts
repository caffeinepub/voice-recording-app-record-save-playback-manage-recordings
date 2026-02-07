import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import { toast } from 'sonner';
import type { Metadata } from '../backend';
import type { LocalRecording } from '../App';

export function useBackendRecordings() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;

  // List recordings
  const {
    data: recordings = [],
    isLoading,
    error: queryError,
  } = useQuery<Metadata[]>({
    queryKey: ['recordings'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.listRecordings();
    },
    enabled: !!actor && !actorFetching && isAuthenticated,
    retry: false,
  });

  // Save recording mutation
  const saveMutation = useMutation({
    mutationFn: async (recording: LocalRecording) => {
      if (!actor) throw new Error('Actor not available');
      
      const arrayBuffer = await recording.blob.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      await actor.createRecording(
        recording.id,
        recording.name,
        recording.mimeType,
        uint8Array
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recordings'] });
      toast.success('Recording saved successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to save recording: ${error.message || 'Unknown error'}`);
    },
  });

  // Rename recording mutation
  const renameMutation = useMutation({
    mutationFn: async ({ id, newName }: { id: string; newName: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.renameRecording(id, newName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recordings'] });
      toast.success('Recording renamed successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to rename recording: ${error.message || 'Unknown error'}`);
    },
  });

  // Delete recording mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deleteRecording(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recordings'] });
      toast.success('Recording deleted successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to delete recording: ${error.message || 'Unknown error'}`);
    },
  });

  return {
    recordings,
    isLoading,
    error: queryError ? String(queryError) : null,
    saveRecording: async (recording: LocalRecording) => {
      try {
        await saveMutation.mutateAsync(recording);
        return true;
      } catch {
        return false;
      }
    },
    renameRecording: (id: string, newName: string) => {
      renameMutation.mutate({ id, newName });
    },
    deleteRecording: (id: string) => {
      deleteMutation.mutate(id);
    },
    isSaving: saveMutation.isPending,
  };
}
