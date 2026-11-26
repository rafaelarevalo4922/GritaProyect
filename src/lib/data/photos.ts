export function photoObjectPath(
  uid: string,
  assessmentId: string,
  findingId: string,
  n: number,
): string {
  return `${uid}/${assessmentId}/${findingId}/${n}.jpg`;
}

export function isOwnedPhotoPath(uid: string, path: string): boolean {
  return path.startsWith(`${uid}/`) && !path.includes("..");
}

export function parsePhotoPath(path: string): {
  uid: string;
  assessmentId: string;
  findingId: string;
} | null {
  const parts = path.split("/");
  if (parts.length !== 4) return null;
  const [uid, assessmentId, findingId, file] = parts;
  if (!file.endsWith(".jpg")) return null;
  return { uid, assessmentId, findingId };
}
