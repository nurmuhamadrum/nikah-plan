const INVITATIONS_PUBLIC_MARKER = "/storage/v1/object/public/invitations/";

/**
 * Mengekstrak object storage path dari public URL bucket `invitations`,
 * sekaligus memvalidasi bahwa file benar-benar milik `workspaceId` tersebut
 * dan bebas dari path traversal.
 */
export function extractInvitationStoragePath(
  url: string | null | undefined,
  workspaceId: string
): string | null {
  if (!url || !workspaceId) return null;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith("blob:") || trimmed.startsWith("data:")) {
    return null;
  }

  let pathname: string;
  try {
    pathname = new URL(trimmed).pathname;
  } catch {
    return null;
  }

  const markerIdx = pathname.indexOf(INVITATIONS_PUBLIC_MARKER);
  if (markerIdx === -1) return null;

  let rawPath = pathname.slice(markerIdx + INVITATIONS_PUBLIC_MARKER.length);
  try {
    rawPath = decodeURIComponent(rawPath);
  } catch {
    return null;
  }

  const expectedPrefix = `${workspaceId}/`;
  if (!rawPath.startsWith(expectedPrefix)) return null;
  if (rawPath.includes("..") || rawPath.length <= expectedPrefix.length) {
    return null;
  }

  return rawPath;
}

/**
 * Menghitung daftar unik object path di bucket `invitations` yang sebelumnya dipakai
 * tetapi tidak lagi direferensikan oleh daftar URL terbaru.
 */
export function findRemovedInvitationPaths(
  previousUrls: Array<string | null | undefined>,
  nextUrls: Array<string | null | undefined>,
  workspaceId: string
): string[] {
  const activePaths = new Set<string>();
  for (const url of nextUrls) {
    const p = extractInvitationStoragePath(url, workspaceId);
    if (p) activePaths.add(p);
  }

  const stalePaths = new Set<string>();
  for (const url of previousUrls) {
    const p = extractInvitationStoragePath(url, workspaceId);
    if (p && !activePaths.has(p)) {
      stalePaths.add(p);
    }
  }

  return Array.from(stalePaths);
}
