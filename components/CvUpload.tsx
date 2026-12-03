"use client";

import { useEffect, useRef, useState } from "react";
import { getSupabase } from "@/lib/supabase";

const MAX_CV_BYTES = 5 * 1024 * 1024; // 5 MB

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * CV upload — Phase 4.
 *
 * The file lives in the private `resumes` storage bucket at
 * `<user_id>/cv.pdf`. Row Level Security on storage.objects only lets
 * a user touch objects under their own user-id folder, and there is
 * deliberately no UPDATE policy — replacing a CV is a remove followed
 * by a fresh upload, both of which the owner's policies allow. The
 * storage path is saved into candidate_profiles.cv_url. Viewing uses a
 * short-lived signed URL generated on click, because the bucket is
 * private.
 */
export default function CvUpload({
  userId,
  initialCvPath,
}: {
  userId: string;
  initialCvPath: string | null;
}) {
  const [cvPath, setCvPath] = useState<string | null>(initialCvPath);
  const [uploadedAt, setUploadedAt] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const path = `${userId}/cv.pdf`;

  // The upload date is not stored on the profile row; read it from the
  // storage object's own metadata instead.
  useEffect(() => {
    let active = true;
    if (!initialCvPath) return;
    (async () => {
      const { data } = await getSupabase()
        .storage.from("resumes")
        .list(userId, { search: "cv.pdf" });
      if (!active) return;
      const file = data?.find((f) => f.name === "cv.pdf");
      const stamp = file?.updated_at ?? file?.created_at;
      if (stamp) setUploadedAt(stamp);
    })();
    return () => {
      active = false;
    };
  }, [userId, initialCvPath]);

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow re-picking the same file later
    if (!file) return;

    setError(null);
    setNotice(null);

    const looksPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!looksPdf) {
      setError("Please choose a PDF file — CVs must be uploaded as PDF.");
      return;
    }
    if (file.size > MAX_CV_BYTES) {
      setError(
        "Your CV is larger than 5 MB. Please upload a smaller PDF file.",
      );
      return;
    }

    setUploading(true);
    const supabase = getSupabase();

    // No storage UPDATE policy exists by design: remove the old object
    // first (a no-op when there is none), then upload fresh.
    await supabase.storage.from("resumes").remove([path]);

    const { error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(path, file, { contentType: "application/pdf" });

    if (uploadError) {
      setError(`Upload failed: ${uploadError.message}`);
      setUploading(false);
      return;
    }

    const { error: profileError } = await supabase
      .from("candidate_profiles")
      .upsert(
        { user_id: userId, cv_url: path },
        { onConflict: "user_id" },
      );

    if (profileError) {
      setError(
        `Your CV was uploaded but could not be linked to your profile: ${profileError.message}`,
      );
      setUploading(false);
      return;
    }

    setCvPath(path);
    setUploadedAt(new Date().toISOString());
    setNotice("CV uploaded successfully.");
    setUploading(false);
  }

  async function handleView() {
    setError(null);
    setOpening(true);
    const { data, error: urlError } = await getSupabase()
      .storage.from("resumes")
      .createSignedUrl(path, 60);
    setOpening(false);
    if (urlError || !data?.signedUrl) {
      setError("Could not open your CV. Please try again.");
      return;
    }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div>
      {cvPath ? (
        <p className="text-[15px] text-slate-700">
          <span className="font-semibold text-emerald-700">CV uploaded</span>
          {uploadedAt ? (
            <span className="text-slate-500">
              {" "}
              — uploaded on {formatDateTime(uploadedAt)}
            </span>
          ) : null}
        </p>
      ) : (
        <p className="text-[15px] text-slate-700">
          You have not uploaded a CV yet. Employers can see the CV you
          attach here when you apply.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={handleFile}
        />
        <button
          type="button"
          className="btn-primary"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading
            ? "Uploading…"
            : cvPath
              ? "Replace CV"
              : "Upload CV (PDF)"}
        </button>
        {cvPath ? (
          <button
            type="button"
            className="rounded-lg border border-navy-300 px-4 py-2 text-sm font-semibold text-navy-800 transition hover:bg-navy-800 hover:text-white disabled:opacity-60"
            disabled={opening}
            onClick={handleView}
          >
            {opening ? "Opening…" : "View / Download CV"}
          </button>
        ) : null}
        <span className="text-sm text-slate-500">PDF only, up to 5 MB.</span>
      </div>

      {error ? (
        <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 ring-1 ring-emerald-200">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
