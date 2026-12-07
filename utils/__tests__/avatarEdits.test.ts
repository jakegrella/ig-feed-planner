import {
  draftRemoveAvatar,
  draftSetAvatar,
  filesToDeleteOnDiscard,
  filesToDeleteOnSave,
  profileAvatarFromDraft,
  startAvatarEditSession,
} from "../avatarEdits";

describe("avatarEdits", () => {
  const originalAvatar = {
    avatarFilename: "avatar-original.jpg",
    avatarUri: undefined,
  };

  describe("remove without save", () => {
    it("clears the draft avatar but does not mark the original file for deletion on discard", () => {
      const session = draftRemoveAvatar(
        startAvatarEditSession(originalAvatar)
      );

      expect(profileAvatarFromDraft(session)).toEqual({
        avatarFilename: undefined,
        avatarUri: undefined,
      });
      expect(filesToDeleteOnDiscard(session)).toEqual([]);
      expect(session.original).toEqual(originalAvatar);
    });

    it("only deletes the original file when the removal is saved", () => {
      const session = draftRemoveAvatar(
        startAvatarEditSession(originalAvatar)
      );

      expect(filesToDeleteOnSave(session)).toEqual(["avatar-original.jpg"]);
      expect(profileAvatarFromDraft(session)).toEqual({
        avatarFilename: undefined,
        avatarUri: undefined,
      });
    });
  });

  describe("replace then discard", () => {
    it("deletes staged files on discard and keeps the original", () => {
      let session = startAvatarEditSession(originalAvatar);
      session = draftSetAvatar(session, {
        avatarFilename: "avatar-new.jpg",
        avatarUri: undefined,
        stagedFilename: "avatar-new.jpg",
      });

      expect(filesToDeleteOnDiscard(session)).toEqual(["avatar-new.jpg"]);
      expect(filesToDeleteOnDiscard(session)).not.toContain(
        "avatar-original.jpg"
      );
    });

    it("deletes the original and keeps the staged file when saved", () => {
      let session = startAvatarEditSession(originalAvatar);
      session = draftSetAvatar(session, {
        avatarFilename: "avatar-new.jpg",
        avatarUri: undefined,
        stagedFilename: "avatar-new.jpg",
      });

      expect(filesToDeleteOnSave(session)).toEqual(["avatar-original.jpg"]);
      expect(profileAvatarFromDraft(session)).toEqual({
        avatarFilename: "avatar-new.jpg",
        avatarUri: undefined,
      });
    });
  });

  describe("replace then remove without save", () => {
    it("discards staged files only — original stays until an explicit save", () => {
      let session = startAvatarEditSession(originalAvatar);
      session = draftSetAvatar(session, {
        avatarFilename: "avatar-new.jpg",
        avatarUri: undefined,
        stagedFilename: "avatar-new.jpg",
      });
      session = draftRemoveAvatar(session);

      expect(profileAvatarFromDraft(session)).toEqual({
        avatarFilename: undefined,
        avatarUri: undefined,
      });
      expect(filesToDeleteOnDiscard(session)).toEqual(["avatar-new.jpg"]);
      expect(filesToDeleteOnDiscard(session)).not.toContain(
        "avatar-original.jpg"
      );
    });

    it("deletes both original and staged files when the removal is saved", () => {
      let session = startAvatarEditSession(originalAvatar);
      session = draftSetAvatar(session, {
        avatarFilename: "avatar-new.jpg",
        avatarUri: undefined,
        stagedFilename: "avatar-new.jpg",
      });
      session = draftRemoveAvatar(session);

      expect(filesToDeleteOnSave(session).sort()).toEqual(
        ["avatar-new.jpg", "avatar-original.jpg"].sort()
      );
    });
  });

  describe("web uri avatar", () => {
    it("clears a uri-only avatar from the draft without scheduling file deletes", () => {
      const session = draftRemoveAvatar(
        startAvatarEditSession({
          avatarUri: "blob:web-avatar",
        })
      );

      expect(profileAvatarFromDraft(session)).toEqual({
        avatarFilename: undefined,
        avatarUri: undefined,
      });
      expect(filesToDeleteOnSave(session)).toEqual([]);
      expect(filesToDeleteOnDiscard(session)).toEqual([]);
    });
  });

  describe("no existing avatar", () => {
    it("does not schedule deletes when removing an empty draft", () => {
      const session = draftRemoveAvatar(startAvatarEditSession({}));

      expect(filesToDeleteOnSave(session)).toEqual([]);
      expect(filesToDeleteOnDiscard(session)).toEqual([]);
    });

    it("keeps a newly staged avatar on save and deletes it on discard", () => {
      let session = startAvatarEditSession({});
      session = draftSetAvatar(session, {
        avatarFilename: "avatar-first.jpg",
        stagedFilename: "avatar-first.jpg",
      });

      expect(filesToDeleteOnSave(session)).toEqual([]);
      expect(filesToDeleteOnDiscard(session)).toEqual(["avatar-first.jpg"]);
    });
  });
});
