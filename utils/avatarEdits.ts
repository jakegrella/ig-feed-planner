export type AvatarFields = {
  avatarFilename?: string;
  avatarUri?: string;
};

export type AvatarEditSession = {
  original: AvatarFields;
  draft: AvatarFields;
  /** Filenames written during this session that are not yet committed. */
  stagedFilenames: string[];
};

export function startAvatarEditSession(
  original: AvatarFields
): AvatarEditSession {
  return {
    original: { ...original },
    draft: { ...original },
    stagedFilenames: [],
  };
}

/** Clears the draft avatar only — does not delete any files. */
export function draftRemoveAvatar(
  session: AvatarEditSession
): AvatarEditSession {
  return {
    ...session,
    draft: {
      avatarFilename: undefined,
      avatarUri: undefined,
    },
  };
}

/** Applies a newly picked avatar to the draft, optionally tracking a staged file. */
export function draftSetAvatar(
  session: AvatarEditSession,
  next: AvatarFields & { stagedFilename?: string }
): AvatarEditSession {
  const stagedFilenames = [...session.stagedFilenames];
  if (next.stagedFilename) {
    stagedFilenames.push(next.stagedFilename);
  }

  return {
    ...session,
    draft: {
      avatarFilename: next.avatarFilename,
      avatarUri: next.avatarUri,
    },
    stagedFilenames,
  };
}

/**
 * Files that should be deleted when the user saves.
 * - Original file if it was replaced or removed
 * - Staged files that are not the final draft selection
 */
export function filesToDeleteOnSave(session: AvatarEditSession): string[] {
  const toDelete = new Set<string>();
  const { original, draft, stagedFilenames } = session;

  if (
    original.avatarFilename &&
    original.avatarFilename !== draft.avatarFilename
  ) {
    toDelete.add(original.avatarFilename);
  }

  for (const filename of stagedFilenames) {
    if (filename !== draft.avatarFilename) {
      toDelete.add(filename);
    }
  }

  return [...toDelete];
}

/**
 * Files that should be deleted when the user leaves without saving.
 * Only staged (unsaved) files — the original avatar must remain intact.
 */
export function filesToDeleteOnDiscard(session: AvatarEditSession): string[] {
  return [...session.stagedFilenames];
}

export function profileAvatarFromDraft(
  session: AvatarEditSession
): AvatarFields {
  return { ...session.draft };
}
