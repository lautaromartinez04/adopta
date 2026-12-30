import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB antes de comprimir
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
]);

export function getUploadsDir(): string {
  return UPLOAD_DIR;
}

export async function saveUploadedImage(file: File): Promise<string> {
  if (!ALLOWED_MIME.has(file.type)) {
    throw new Error("Formato no soportado. Subí imágenes JPG, PNG o WebP.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("La imagen supera el límite de 10 MB.");
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });

  const inputBuffer = Buffer.from(await file.arrayBuffer());
  const optimized = await sharp(inputBuffer)
    .rotate()
    .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.webp`;
  const targetPath = path.join(UPLOAD_DIR, filename);
  await fs.writeFile(targetPath, optimized);

  return `/api/uploads/${filename}`;
}

export async function deleteLocalUploadIfOwned(url: string): Promise<void> {
  if (!url.startsWith("/api/uploads/")) return;
  const filename = path.basename(url);
  if (!filename || filename.includes("..") || !filename.endsWith(".webp")) return;

  const targetPath = path.join(UPLOAD_DIR, filename);
  try {
    await fs.unlink(targetPath);
  } catch {
    // Archivo ya inexistente
  }
}
