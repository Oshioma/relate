"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/ui/link";
import { cn } from "@/lib/utils";
import { useFormDraft } from "@/lib/use-form-draft";
import { SUBMISSION_KINDS, historyLabel } from "@/lib/timeline/rewriting-history/taxonomy";
import type { TimelineHistorySubmission } from "@/types/database";
import { submitHistoryContribution } from "../actions";

// CONTRIBUTE — a member suggests something with a source, or marks it as an
// unsourced research question. What they type is kept as a draft in the
// browser while they write (it survives a refresh) and cleared once sent.
// Nothing they send changes the record: staff read it and act on it by hand,
// and every edit to the record is kept in its history.

const STATUS_STYLE: Record<TimelineHistorySubmission["status"], string> = {
  pending: "bg-sky-600/10 text-sky-800 dark:text-sky-300",
  approved: "bg-emerald-600/10 text-emerald-800 dark:text-emerald-300",
  rejected: "bg-rose-600/10 text-rose-800 dark:text-rose-300",
};

const STATUS_LABEL: Record<TimelineHistorySubmission["status"], string> = {
  pending: "Waiting to be checked",
  approved: "Accepted",
  rejected: "Not accepted",
};

export function Contribute({
  communitySlug,
  subjectId,
  isMember,
  submissions,
}: {
  communitySlug: string;
  subjectId: string;
  isMember: boolean;
  submissions: TimelineHistorySubmission[];
}) {
  const router = useRouter();
  const { formRef, clearDraft } = useFormDraft(`rewriting-history:contribute:${subjectId}`);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (!isMember) {
    return (
      <p className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
        <Link href={`/c/${communitySlug}`} className="font-medium text-foreground underline underline-offset-2">
          Join this community
        </Link>{" "}
        to suggest corrections, documents, images or translations.
      </p>
    );
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError(null);
    setSent(false);
    startTransition(async () => {
      const result = await submitHistoryContribution(communitySlug, {
        subjectId,
        kind: String(data.get("kind") ?? ""),
        title: String(data.get("title") ?? ""),
        body: String(data.get("body") ?? ""),
        sourceCitation: String(data.get("sourceCitation") ?? ""),
        sourceUrl: String(data.get("sourceUrl") ?? ""),
        isUnsourcedQuestion: data.get("isUnsourcedQuestion") === "on",
      });
      if ("error" in result) {
        setError(result.error);
        return;
      }
      clearDraft();
      form.reset();
      setSent(true);
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <form ref={formRef} onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">What are you adding?</span>
          <select name="kind" defaultValue={SUBMISSION_KINDS[0].key} className="w-full rounded-lg border bg-background px-3 py-2">
            {SUBMISSION_KINDS.map((kind) => (
              <option key={kind.key} value={kind.key}>
                {kind.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Short title</span>
          <input name="title" required minLength={3} maxLength={200} className="w-full rounded-lg border bg-background px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">What it is, and why it matters</span>
          <textarea name="body" required minLength={10} rows={6} className="w-full rounded-lg border bg-background px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Source</span>
          <span className="mb-1 block text-xs text-muted-foreground">Author, title, year, page — or the archive and catalogue number.</span>
          <input name="sourceCitation" maxLength={2000} className="w-full rounded-lg border bg-background px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Link to the source (optional)</span>
          <input name="sourceUrl" type="url" inputMode="url" placeholder="https://" maxLength={2000} className="w-full rounded-lg border bg-background px-3 py-2" />
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input name="isUnsourcedQuestion" type="checkbox" className="mt-1" />
          <span>
            This is an unsourced research question
            <span className="block text-xs text-muted-foreground">It will be shown as a question to investigate, never as a fact.</span>
          </span>
        </label>
        {error && <p className="rounded-lg bg-rose-600/10 p-2.5 text-sm text-rose-800 dark:text-rose-200">{error}</p>}
        {sent && <p className="rounded-lg bg-emerald-600/10 p-2.5 text-sm text-emerald-800 dark:text-emerald-200">Thank you — it has been sent to be checked.</p>}
        <button type="submit" disabled={pending} className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-50">
          {pending ? "Sending…" : "Send for checking"}
        </button>
      </form>

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Your contributions here</h3>
        {submissions.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Nothing sent yet.</p>
        ) : (
          <ul className="mt-2 space-y-3">
            {submissions.map((submission) => (
              <li key={submission.id} className="rounded-xl border bg-card p-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cn("rounded px-1.5 py-0.5 text-[11px] font-semibold", STATUS_STYLE[submission.status])}>
                    {STATUS_LABEL[submission.status]}
                  </span>
                  <span className="text-xs text-muted-foreground">{historyLabel("submission", submission.kind)}</span>
                </div>
                <p className="mt-1 font-medium">{submission.title}</p>
                {submission.review_note && <p className="mt-1 text-xs text-muted-foreground">Reviewer: {submission.review_note}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
