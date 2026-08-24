"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import DataResidencyNotice from "@/components/DataResidencyNotice";
import DictationButton from "@/components/DictationButton";
import { INDIAN_STATES } from "@/lib/india-states";
import { deleteDocumentLocally, saveDocumentLocally, saveProfileLocally } from "@/lib/local-profile-store";
import type { ExtractedProfileFields } from "@/lib/ocr-extract";
import type { BusinessProfileInput } from "@/lib/validation";
import { businessProfileSchema } from "@/lib/validation";

const DEFAULT_PROFILE: BusinessProfileInput = {
  businessName: "",
  ownerName: "",
  sector: "Services",
  enterpriseCategory: "Micro",
  state: "Maharashtra",
  annualTurnoverInr: 1_000_000,
  employeeCount: 3,
  yearsOperating: 2,
  isUdyamRegistered: false,
  isGstRegistered: false,
  gstScheme: "none",
  ownerCategory: "general",
  language: "en",
};

const FIELD_LABELS: Record<keyof ExtractedProfileFields, string> = {
  businessName: "Business name",
  ownerName: "Owner name",
  state: "State",
  sector: "Sector",
  enterpriseCategory: "Enterprise category",
  isGstRegistered: "GST registration",
  isUdyamRegistered: "Udyam registration",
  gstin: "GSTIN",
  udyamNumber: "Udyam number",
};

const STEPS = ["Upload document", "Business basics", "Size & finances", "Registrations", "Review"] as const;

type OcrStatus = "idle" | "processing" | "done" | "error";

export default function IntakeForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Generated up front and reused as the profile's storage id — this lets an
  // optional local document copy (saved during the upload step, before the
  // rest of the form exists) end up filed under the same id as the profile.
  const [draftId] = useState(() => crypto.randomUUID());
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<BusinessProfileInput>(DEFAULT_PROFILE);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [ocrStatus, setOcrStatus] = useState<OcrStatus>("idle");
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [autoFilledKeys, setAutoFilledKeys] = useState<string[]>([]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [keepDocumentCopy, setKeepDocumentCopy] = useState(false);

  function update<K extends keyof BusinessProfileInput>(key: K, value: BusinessProfileInput[K]) {
    setProfile((p) => ({ ...p, [key]: value }));
  }

  function stepIsValid(): boolean {
    if (step === 1) return profile.businessName.trim().length > 0 && profile.ownerName.trim().length > 0;
    if (step === 2) return profile.annualTurnoverInr >= 0 && profile.employeeCount >= 0;
    return true;
  }

  async function handleFileUpload(file: File) {
    setOcrStatus("processing");
    setOcrError(null);
    setAutoFilledKeys([]);
    setUploadedFile(file);
    setKeepDocumentCopy(false);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/ocr", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        setOcrError(data.error ?? "Could not read that document.");
        setOcrStatus("error");
        return;
      }

      const fields = data.fields as ExtractedProfileFields;
      const applied: string[] = [];

      setProfile((p) => {
        const next = { ...p };
        if (fields.businessName) {
          next.businessName = fields.businessName;
          applied.push("businessName");
        }
        if (fields.ownerName) {
          next.ownerName = fields.ownerName;
          applied.push("ownerName");
        }
        if (fields.state) {
          next.state = fields.state;
          applied.push("state");
        }
        if (fields.sector) {
          next.sector = fields.sector;
          applied.push("sector");
        }
        if (fields.enterpriseCategory) {
          next.enterpriseCategory = fields.enterpriseCategory;
          applied.push("enterpriseCategory");
        }
        if (fields.isGstRegistered) {
          next.isGstRegistered = true;
          if (next.gstScheme === "none") next.gstScheme = "regular";
          applied.push("isGstRegistered");
        }
        if (fields.isUdyamRegistered) {
          next.isUdyamRegistered = true;
          applied.push("isUdyamRegistered");
        }
        return next;
      });

      setAutoFilledKeys(applied);
      setOcrStatus("done");
    } catch {
      setOcrError("Could not reach the document reader. Please try again or fill the form manually.");
      setOcrStatus("error");
    }
  }

  async function toggleKeepDocumentCopy(checked: boolean) {
    setKeepDocumentCopy(checked);
    if (checked && uploadedFile) {
      await saveDocumentLocally(draftId, uploadedFile);
    } else {
      await deleteDocumentLocally(draftId);
    }
  }

  async function handleSubmit() {
    setError(null);
    const parsed = businessProfileSchema.safeParse(profile);
    if (!parsed.success) {
      setError("Please check the highlighted fields and try again.");
      return;
    }
    setSubmitting(true);
    try {
      await saveProfileLocally(parsed.data, draftId);
      router.push(`/results/${draftId}`);
    } catch {
      setError("Could not save to this device's storage. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <ol className="mb-8 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-500">
        {STEPS.map((label, i) => (
          <li key={label} className={`flex-1 text-center ${i === step ? "font-semibold text-zinc-900 dark:text-zinc-100" : ""}`}>
            <div
              className={`mx-auto mb-1 h-1.5 rounded-full ${
                i <= step ? "bg-zinc-900 dark:bg-zinc-100" : "bg-zinc-200 dark:bg-zinc-800"
              }`}
            />
            {label}
          </li>
        ))}
      </ol>

      <DataResidencyNotice language={profile.language} />

      <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        {step === 0 && (
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Upload a GST certificate, Udyam registration, or invoice
              </h2>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                Optional — we&apos;ll auto-fill what we can read from it. The file is sent for one-time
                reading only: our server processes it in memory and discards it immediately, never writing
                it to disk or a database. You can review and correct everything before submitting, or skip
                this and enter details manually.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf,application/pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={ocrStatus === "processing"}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-zinc-300 px-6 py-10 text-center transition-colors hover:border-zinc-400 disabled:opacity-60 dark:border-zinc-700 dark:hover:border-zinc-600"
            >
              {ocrStatus === "processing" ? (
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Sending for one-time reading — not stored on our servers...
                </span>
              ) : (
                <>
                  <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Tap to choose a file</span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-500">
                    JPG, PNG, PDF, or Word (.docx), up to 10MB
                  </span>
                </>
              )}
            </button>

            {ocrStatus === "error" && (
              <p className="text-sm text-red-600 dark:text-red-400">{ocrError}</p>
            )}

            {ocrStatus === "done" && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 text-sm dark:border-emerald-900/50 dark:bg-emerald-950/20">
                {autoFilledKeys.length > 0 ? (
                  <>
                    <p className="font-medium text-emerald-800 dark:text-emerald-300">
                      Auto-filled {autoFilledKeys.length} field{autoFilledKeys.length > 1 ? "s" : ""} — review them
                      in the next steps:
                    </p>
                    <ul className="mt-1 flex flex-wrap gap-1.5">
                      {autoFilledKeys.map((key) => (
                        <li
                          key={key}
                          className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                        >
                          {FIELD_LABELS[key as keyof ExtractedProfileFields] ?? key}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="text-zinc-600 dark:text-zinc-400">
                    We couldn&apos;t confidently read any fields from that image — no problem, just fill the form
                    in the next steps.
                  </p>
                )}
              </div>
            )}

            {ocrStatus === "done" && uploadedFile && (
              <label className="flex items-start gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                <input
                  type="checkbox"
                  checked={keepDocumentCopy}
                  onChange={(e) => toggleKeepDocumentCopy(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  Also keep an encrypted copy of this file on this device (optional). It stays local and
                  encrypted, same as your profile — never uploaded again after this.
                </span>
              </label>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-4">
            <Field label="Business name">
              <div className="flex gap-2">
                <input
                  className={inputClass}
                  value={profile.businessName}
                  onChange={(e) => update("businessName", e.target.value)}
                  placeholder="e.g. Sharma Textiles"
                />
                <DictationButton
                  language={profile.language}
                  onResult={(text) => update("businessName", text)}
                />
              </div>
            </Field>
            <Field label="Owner name">
              <div className="flex gap-2">
                <input
                  className={inputClass}
                  value={profile.ownerName}
                  onChange={(e) => update("ownerName", e.target.value)}
                  placeholder="e.g. Ravi Sharma"
                />
                <DictationButton
                  language={profile.language}
                  onResult={(text) => update("ownerName", text)}
                />
              </div>
            </Field>
            <Field label="State">
              <select className={inputClass} value={profile.state} onChange={(e) => update("state", e.target.value)}>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Sector">
              <select
                className={inputClass}
                value={profile.sector}
                onChange={(e) => update("sector", e.target.value as BusinessProfileInput["sector"])}
              >
                <option value="Manufacturing">Manufacturing</option>
                <option value="Services">Services</option>
                <option value="Trading">Trading</option>
                <option value="Agriculture">Agriculture</option>
              </select>
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <Field label="Enterprise category">
              <select
                className={inputClass}
                value={profile.enterpriseCategory}
                onChange={(e) => update("enterpriseCategory", e.target.value as BusinessProfileInput["enterpriseCategory"])}
              >
                <option value="Micro">Micro</option>
                <option value="Small">Small</option>
                <option value="Medium">Medium</option>
              </select>
            </Field>
            <Field label="Annual turnover (Rs.)">
              <input
                type="number"
                min={0}
                className={inputClass}
                value={profile.annualTurnoverInr}
                onChange={(e) => update("annualTurnoverInr", Number(e.target.value))}
              />
            </Field>
            <Field label="Number of employees">
              <input
                type="number"
                min={0}
                className={inputClass}
                value={profile.employeeCount}
                onChange={(e) => update("employeeCount", Number(e.target.value))}
              />
            </Field>
            <Field label="Years operating (0 if not yet started)">
              <input
                type="number"
                min={0}
                className={inputClass}
                value={profile.yearsOperating}
                onChange={(e) => update("yearsOperating", Number(e.target.value))}
              />
            </Field>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <ToggleField
              label="Registered under Udyam?"
              value={profile.isUdyamRegistered}
              onChange={(v) => update("isUdyamRegistered", v)}
            />
            <ToggleField
              label="Registered under GST?"
              value={profile.isGstRegistered}
              onChange={(v) => {
                update("isGstRegistered", v);
                if (!v) update("gstScheme", "none");
                else if (profile.gstScheme === "none") update("gstScheme", "regular");
              }}
            />
            {profile.isGstRegistered && (
              <Field label="GST scheme">
                <select
                  className={inputClass}
                  value={profile.gstScheme}
                  onChange={(e) => update("gstScheme", e.target.value as BusinessProfileInput["gstScheme"])}
                >
                  <option value="regular">Regular</option>
                  <option value="composition">Composition</option>
                </select>
              </Field>
            )}
            <Field label="Owner category (for targeted schemes)">
              <select
                className={inputClass}
                value={profile.ownerCategory}
                onChange={(e) => update("ownerCategory", e.target.value as BusinessProfileInput["ownerCategory"])}
              >
                <option value="general">General</option>
                <option value="sc_st">SC/ST</option>
                <option value="obc">OBC</option>
                <option value="women">Women</option>
                <option value="minority">Minority</option>
                <option value="pwd">Person with Disability</option>
              </select>
            </Field>
            <Field label="Preferred language">
              <select
                className={inputClass}
                value={profile.language}
                onChange={(e) => update("language", e.target.value as BusinessProfileInput["language"])}
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </Field>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-3 text-sm">
            <SummaryRow label="Business" value={`${profile.businessName} (${profile.ownerName})`} />
            <SummaryRow label="Location" value={profile.state} />
            <SummaryRow label="Sector" value={`${profile.sector}, ${profile.enterpriseCategory} enterprise`} />
            <SummaryRow label="Turnover" value={`Rs. ${profile.annualTurnoverInr.toLocaleString("en-IN")}/year`} />
            <SummaryRow label="Employees" value={String(profile.employeeCount)} />
            <SummaryRow label="Udyam / GST" value={`${profile.isUdyamRegistered ? "Udyam ✓" : "Udyam ✗"} · ${profile.isGstRegistered ? `GST ✓ (${profile.gstScheme})` : "GST ✗"}`} />
            {error && <p className="text-red-600 dark:text-red-400">{error}</p>}
          </div>
        )}

        <div className="mt-6 flex justify-between">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="rounded-full border border-zinc-300 px-5 py-2 text-sm font-medium text-zinc-700 disabled:opacity-0 dark:border-zinc-700 dark:text-zinc-300"
          >
            Back
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => stepIsValid() && setStep((s) => s + 1)}
              disabled={!stepIsValid()}
              className="rounded-full bg-zinc-900 px-6 py-2 text-sm font-medium text-white disabled:opacity-40 dark:bg-white dark:text-zinc-900"
            >
              {step === 0 ? (ocrStatus === "done" ? "Continue" : "Skip / Continue") : "Next"}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="rounded-full bg-emerald-600 px-6 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {submitting ? "Checking eligibility..." : "See my results"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-100";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">{label}</span>
      {children}
    </label>
  );
}

function ToggleField({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-zinc-700 dark:text-zinc-300">{label}</span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onChange(true)}
          className={`rounded-full px-4 py-1.5 text-xs font-medium ${
            value ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900" : "border border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
          }`}
        >
          Yes
        </button>
        <button
          type="button"
          onClick={() => onChange(false)}
          className={`rounded-full px-4 py-1.5 text-xs font-medium ${
            !value ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900" : "border border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
          }`}
        >
          No
        </button>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-zinc-100 pb-2 dark:border-zinc-900">
      <span className="text-zinc-500 dark:text-zinc-500">{label}</span>
      <span className="font-medium text-zinc-900 dark:text-zinc-100">{value}</span>
    </div>
  );
}
