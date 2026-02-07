import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Metadata {
    id: string;
    owner: Principal;
    blob: Uint8Array;
    name: string;
    createdAt: Time;
    mimeType: string;
    sizeBytes: bigint;
}
export type RecordingId = string;
export type Time = bigint;
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createRecording(id: RecordingId, name: string, mimeType: string, blob: Uint8Array): Promise<void>;
    deleteRecording(recordingId: RecordingId): Promise<void>;
    getCallerUserRole(): Promise<UserRole>;
    getRecording(recordingId: RecordingId): Promise<Metadata>;
    isCallerAdmin(): Promise<boolean>;
    listRecordings(): Promise<Array<Metadata>>;
    renameRecording(recordingId: RecordingId, newName: string): Promise<void>;
}
