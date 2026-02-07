import List "mo:core/List";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  module VoiceRecording {
    public type Metadata = {
      id : Text;
      owner : Principal;
      name : Text;
      createdAt : Time.Time;
      mimeType : Text;
      sizeBytes : Nat;
      blob : Blob;
    };

    public func compare(a : Metadata, b : Metadata) : Order.Order {
      switch (Text.compare(a.name, b.name)) {
        case (#equal) { Text.compare(a.id, b.id) };
        case (order) { order };
      };
    };
  };

  public type RecordingId = Text;
  public type Metadata = VoiceRecording.Metadata;

  // Initialize the access control system state
  let accessControlState = AccessControl.initState();

  include MixinAuthorization(accessControlState);

  // Recording storage
  let recordings = Map.empty<Principal, List.List<Metadata>>();

  public shared ({ caller }) func createRecording(id : RecordingId, name : Text, mimeType : Text, blob : Blob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create recordings");
    };

    let newRecording : Metadata = {
      id;
      owner = caller;
      name;
      createdAt = Time.now();
      mimeType;
      sizeBytes = blob.size();
      blob;
    };

    let userRecordings : List.List<Metadata> = switch (recordings.get(caller)) {
      case (null) { List.empty<Metadata>() };
      case (?list) { list };
    };

    let recordingExists = userRecordings.toArray().any(
      func(existing) { existing.id == id }
    );

    if (recordingExists) {
      Runtime.trap("Recording with id " # id # " already exists");
    };

    userRecordings.add(newRecording);
    recordings.add(caller, userRecordings);
  };

  public query ({ caller }) func listRecordings() : async [Metadata] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list recordings");
    };

    let userRecordings : List.List<Metadata> = switch (recordings.get(caller)) {
      case (null) { List.empty<Metadata>() };
      case (?list) { list };
    };
    userRecordings.toArray().sort();
  };

  public query ({ caller }) func getRecording(recordingId : RecordingId) : async Metadata {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can fetch recordings");
    };

    let userRecordings : List.List<Metadata> = switch (recordings.get(caller)) {
      case (null) { List.empty<Metadata>() };
      case (?list) { list };
    };

    switch (userRecordings.values().find(func(recording) { recording.id == recordingId })) {
      case (null) { Runtime.trap("Recording with id " # recordingId # " not found") };
      case (?recording) { recording };
    };
  };

  public shared ({ caller }) func renameRecording(recordingId : RecordingId, newName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can rename recordings");
    };

    let userRecordings : List.List<Metadata> = switch (recordings.get(caller)) {
      case (null) { List.empty<Metadata>() };
      case (?list) { list };
    };

    let modified = userRecordings.map<Metadata, Metadata>(
      func(recording) {
        if (recording.id == recordingId) {
          {
            id = recording.id;
            owner = recording.owner;
            name = newName;
            createdAt = recording.createdAt;
            mimeType = recording.mimeType;
            sizeBytes = recording.sizeBytes;
            blob = recording.blob;
          };
        } else {
          recording;
        };
      }
    );

    if (userRecordings.values().all(func(recording) { recording.id != recordingId })) {
      Runtime.trap("Recording with id " # recordingId # " not found");
    };

    recordings.add(caller, modified);
  };

  public shared ({ caller }) func deleteRecording(recordingId : RecordingId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete recordings");
    };

    let userRecordings : List.List<Metadata> = switch (recordings.get(caller)) {
      case (null) { List.empty<Metadata>() };
      case (?list) { list };
    };

    let filtered = userRecordings.filter(
      func(recording) { recording.id != recordingId }
    );

    if (userRecordings.size() == filtered.size()) {
      Runtime.trap("Recording with id " # recordingId # " not found");
    };

    recordings.add(caller, filtered);
  };
};
