"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCommunityBySlug, getMembership, isCommunityMember, isCommunityStaff } from "@/lib/data/community";
import { getStoriesForEvent } from "@/lib/data/rewriting-history";
import { communityHasTimeline } from "@/lib/timeline/availability";
import { rewritingPath } from "@/lib/timeline/rewriting-history/shared";
import { SUBMISSION_KINDS } from "@/lib/timeline/rewriting-history/taxonomy";
import type { TimelineHistoryRevision } from "@/types/database";

// CONTRIBUTIONS, MODERATION, BOOKMARKS AND HISTORY FOR "THE REWRITING OF HISTORY".
//
// Every check here is also a row level security policy; these exist to turn a
// refusal into a sentence a person can act on.

type ReaderContext =
  | { error: string }
  | {
      supabase: Awaited<ReturnType<typeof createClient>>;
      community: NonNullable<Awaited<ReturnType<typeof getCommunityBySlug>>>;
      userId: string;
      isStaff: boolean;
    };

async function readerContext(communitySlug: string): Promise<ReaderContext> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You need to be signed in." };
  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community) return { error: "That community no longer exists." };
  if (!communityHasTimeline(community)) return { error: "This community doesn't have a timeline." };
  const membership = await getMembership(supabase, community.id, user.id);
  if (!isCommunityMember(community, membership, user.id)) {
    return { error: "Join this community to contribute to its research." };
  }
  return {
    supabase,
    community,
    userId: user.id,
    isStaff: isCommunityStaff(community, membership, user.id),
  };
}

const SUBMISSION_KEYS = SUBMISSION_KINDS.map((kind) => kind.key) as [string, ...string[]];

const submissionSchema = z
  .object({
    subjectId: z.string().uuid().nullable(),
    kind: z.enum(SUBMISSION_KEYS),
    title: z.string().trim().min(3, "Give it a short title.").max(200),
    body: z.string().trim().min(10, "Say a little more about it.").max(20000),
    sourceCitation: z.string().trim().max(2000).optional().default(""),
    sourceUrl: z
      .string()
      .trim()
      .max(2000)
      .optional()
      .default("")
      .refine((value) => !value || /^https?:\/\//i.test(value), "A link has to start with http:// or https://"),
    isUnsourcedQuestion: z.boolean().default(false),
  })
  .refine((value) => value.isUnsourcedQuestion || value.sourceCitation.length > 0 || value.sourceUrl.length > 0, {
    message: "Add a source — or tick “This is an unsourced research question”.",
    path: ["sourceCitation"],
  });

export type SubmissionInput = z.input<typeof submissionSchema>;

/**
 * A contribution. Always goes in as pending; nothing a member sends is shown
 * to other readers until a staff member approves it, and nothing is ever
 * overwritten — an approved suggestion is acted on by staff, by hand, in the
 * record itself, where the edit is kept in its history.
 */
export async function submitHistoryContribution(
  communitySlug: string,
  input: SubmissionInput
): Promise<{ error: string } | { ok: true }> {
  const context = await readerContext(communitySlug);
  if ("error" in context) return { error: context.error };
  const parsed = submissionSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const value = parsed.data;
  const { supabase, community, userId } = context;
  const { error } = await supabase.from("timeline_history_submissions").insert({
    community_id: community.id,
    subject_id: value.subjectId,
    kind: value.kind,
    title: value.title,
    body: value.body,
    source_citation: value.sourceCitation || null,
    source_url: value.sourceUrl || null,
    is_unsourced_question: value.isUnsourcedQuestion,
    status: "pending",
    created_by: userId,
  });
  if (error) return { error: error.message };
  revalidatePath(rewritingPath(community.slug));
  return { ok: true };
}

/** Staff only: approve or reject a contribution, with a note the contributor can read. */
export async function reviewHistorySubmission(
  communitySlug: string,
  submissionId: string,
  decision: "approved" | "rejected",
  note: string
): Promise<{ error: string } | { ok: true }> {
  const context = await readerContext(communitySlug);
  if ("error" in context) return { error: context.error };
  if (!context.isStaff) return { error: "Only staff can review contributions." };
  const { supabase, community, userId } = context;
  const { error } = await supabase
    .from("timeline_history_submissions")
    .update({
      status: decision,
      review_note: note.trim() || null,
      reviewed_by: userId,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", submissionId)
    .eq("community_id", community.id);
  if (error) return { error: error.message };
  revalidatePath(rewritingPath(community.slug));
  return { ok: true };
}

/** Save a subject to the reader's own research collection, or take it out. */
export async function toggleSavedSubject(
  communitySlug: string,
  subjectId: string,
  save: boolean
): Promise<{ error: string } | { ok: true; saved: boolean }> {
  const context = await readerContext(communitySlug);
  if ("error" in context) return { error: context.error };
  const { supabase, community, userId } = context;
  if (save) {
    const { error } = await supabase
      .from("timeline_history_saves")
      .upsert(
        { user_id: userId, community_id: community.id, subject_id: subjectId, collection: "My research" },
        { onConflict: "user_id,subject_id,collection", ignoreDuplicates: true }
      );
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase
      .from("timeline_history_saves")
      .delete()
      .eq("user_id", userId)
      .eq("subject_id", subjectId);
    if (error) return { error: error.message };
  }
  return { ok: true, saved: save };
}

/** The stories a record belongs to, for the "Follow the story" button on the main timeline. */
export async function loadStoriesForEvent(eventId: string): Promise<{ slug: string; title: string; stage: string }[]> {
  if (!/^[0-9a-f-]{36}$/i.test(eventId)) return [];
  const supabase = await createClient();
  return getStoriesForEvent(supabase, eventId);
}

/** Staff only: the change history of a subject and everything under it. */
export async function loadHistoryRevisions(
  communitySlug: string,
  rowIds: string[]
): Promise<{ error: string } | { ok: true; revisions: TimelineHistoryRevision[] }> {
  const context = await readerContext(communitySlug);
  if ("error" in context) return { error: context.error };
  if (!context.isStaff) return { error: "Only staff can see the change history." };
  const ids = rowIds.filter((id) => /^[0-9a-f-]{36}$/i.test(id)).slice(0, 500);
  if (!ids.length) return { ok: true, revisions: [] };
  const { data, error } = await context.supabase
    .from("timeline_history_revisions")
    .select("*")
    .in("row_id", ids)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) return { error: error.message };
  return { ok: true, revisions: data ?? [] };
}
