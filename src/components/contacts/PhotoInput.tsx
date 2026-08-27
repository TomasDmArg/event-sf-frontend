"use client";

import { useId, useRef, useState } from "react";
import { X } from "lucide-react";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SOURCE_BYTES = 2 * 1024 * 1024; // 2 MB, matches the API's cap on the raw upload
const MAX_DIMENSION = 512; // longest edge, post-downscale
const OUTPUT_QUALITY = 0.85;

/**
 * Resize `file` so its longest edge is at most `MAX_DIMENSION`, and re-encode it
 * as a JPEG data URL. Downscaling client-side (per spec.md Clarifications) keeps
 * upload payloads small regardless of what the user picked — the backend also
 * re-compresses to WebP on its side, so this is a first pass, not the only one.
 */
async function downscaleToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your browser can't process images. Try a different browser.");
    ctx.drawImage(bitmap, 0, 0, width, height);

    return canvas.toDataURL("image/jpeg", OUTPUT_QUALITY);
  } finally {
    bitmap.close();
  }
}

/**
 * Photo upload control: pick a file, validate it client-side, downscale it, and
 * carry the result (or the contact's existing photo, if untouched) as a hidden
 * form field named `photo` so it participates in `ContactForm`'s normal submit —
 * including on PUT, where an untouched value must still be resent or the API
 * will wipe it.
 */
export default function PhotoInput({
  initialPhoto,
  error,
}: {
  initialPhoto?: string | null;
  error?: string;
}) {
  const [photo, setPhoto] = useState<string | null>(initialPhoto ?? null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const id = useId();
  const fileId = `photo-file-${id}`;
  const errorId = `photo-error-${id}`;
  const shownError = localError ?? error;

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow re-picking the same file later
    if (!file) return;

    setLocalError(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setLocalError("Photo must be a JPEG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      setLocalError("Photo must be 2 MB or smaller.");
      return;
    }

    setPending(true);
    try {
      setPhoto(await downscaleToDataUrl(file));
    } catch {
      setLocalError("That image couldn't be processed. Try a different file.");
    } finally {
      setPending(false);
    }
  }

  function handleRemove() {
    setPhoto(null);
    setLocalError(null);
  }

  return (
    <div>
      <label htmlFor={fileId} className="mb-1.5 block text-[13px] font-medium text-foreground">
        Photo
        <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">optional</span>
      </label>

      <div className="flex items-center gap-4">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- base64 data URL, not an optimizable remote asset
          <img
            src={photo}
            alt=""
            className="h-16 w-16 shrink-0 rounded-full aspect-square object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-dashed border-border text-[11px] text-muted-foreground"
          >
            No photo
          </span>
        )}

        <div className="flex flex-col items-start gap-1.5">
          <input
            ref={fileInputRef}
            id={fileId}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            onChange={handleFileChange}
            disabled={pending}
            aria-invalid={shownError ? true : undefined}
            aria-describedby={shownError ? errorId : undefined}
            className="text-[13px] text-muted-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-secondary file:px-3 file:py-1.5 file:text-[13px] file:font-medium file:text-secondary-foreground hover:file:bg-secondary/70"
          />
          {photo ? (
            <button
              type="button"
              onClick={handleRemove}
              className="inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-destructive"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Remove photo
            </button>
          ) : null}
        </div>
      </div>

      <input type="hidden" name="photo" value={photo ?? ""} />

      {shownError ? (
        <p id={errorId} role="alert" className="mt-1.5 text-[13px] text-destructive">
          {shownError}
        </p>
      ) : null}
    </div>
  );
}
