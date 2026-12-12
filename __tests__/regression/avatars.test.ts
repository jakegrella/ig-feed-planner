import {
  draftRemoveAvatar,
  draftSetAvatar,
  filesToDeleteOnDiscard,
  filesToDeleteOnSave,
  profileAvatarFromDraft,
  startAvatarEditSession,
} from "../../utils/avatarEdits";

/**
 * Regression: discarding avatar edits must not delete the committed original,
 * and saving a removal must delete it.
 */
describe("regression: avatar edits", () => {
  const original = {
    avatarFilename: "avatar-original.jpg",
    avatarUri: undefined as string | undefined,
  };

  it("does not delete the original avatar when a removal is discarded", () => {
    const session = draftRemoveAvatar(startAvatarEditSession(original));

    expect(filesToDeleteOnDiscard(session)).toEqual([]);
    expect(filesToDeleteOnSave(session)).toEqual(["avatar-original.jpg"]);
  });

  it("deletes only staged files when a replacement is discarded", () => {
    let session = startAvatarEditSession(original);
    session = draftSetAvatar(session, {
      avatarFilename: "avatar-new.jpg",
      stagedFilename: "avatar-new.jpg",
    });

    expect(filesToDeleteOnDiscard(session)).toEqual(["avatar-new.jpg"]);
    expect(profileAvatarFromDraft(session).avatarFilename).toBe(
      "avatar-new.jpg"
    );
  });

  it("commits a replacement by deleting the original on save", () => {
    let session = startAvatarEditSession(original);
    session = draftSetAvatar(session, {
      avatarFilename: "avatar-new.jpg",
      stagedFilename: "avatar-new.jpg",
    });

    expect(filesToDeleteOnSave(session)).toEqual(["avatar-original.jpg"]);
    expect(filesToDeleteOnDiscard(session)).not.toContain(
      "avatar-original.jpg"
    );
  });
});
