import { useEffect, useState } from "react";
import { FileText, Sparkles, Send, Wand2, Search } from "lucide-react";
import { useArtifacts } from "@/hooks/use-artifacts";
import { useProjects } from "@/hooks/use-projects";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { Artifact, ArtifactType } from "@shared/artifacts";

type Page = "home" | "frontier" | "identity" | "onboarding" | "agents" | "ideas" | "projects" | "artifacts" | "reviews";

const artifactTypes: ArtifactType[] = ["prd", "memo", "deck", "brief", "case_study", "narrative"];

export default function ArtifactsPage({ onNavigate }: { onNavigate?: (page: Page) => void }) {
  const { data: artifacts = [], isLoading, createArtifact, updateArtifact, generateArtifact, publishArtifact, isSaving } = useArtifacts();
  const { data: projects = [] } = useProjects();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState({ title: "", type: "memo" as ArtifactType, linkedSprintId: "" });
  const [editor, setEditor] = useState<Artifact | null>(null);

  const filtered = artifacts.filter((artifact) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return artifact.title.toLowerCase().includes(query) || artifact.summary.toLowerCase().includes(query);
  });

  useEffect(() => {
    if (!selectedId && filtered[0]) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  useEffect(() => {
    const next = artifacts.find((artifact) => artifact.id === selectedId) ?? null;
    setEditor(next ? { ...next } : null);
  }, [artifacts, selectedId]);

  async function handleCreate() {
    if (!draft.title.trim()) return;
    const created = await createArtifact({
      title: draft.title,
      type: draft.type,
      linkedSprintId: draft.linkedSprintId ? Number(draft.linkedSprintId) : null,
    });
    setDraft({ title: "", type: "memo", linkedSprintId: "" });
    setSelectedId(created.id);
  }

  async function handleSave() {
    if (!editor) return;
    await updateArtifact({
      id: editor.id,
      updates: {
        title: editor.title,
        summary: editor.summary,
        content: editor.content,
        status: editor.status,
        type: editor.type,
      },
    });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[32px] border border-white/[0.08] bg-white/[0.03] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Artifacts</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">Proof-of-work editor</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Turn sprint output into usable PRDs, memos, briefs, and narratives. Each artifact keeps version state and links back to the sprint that produced it.
            </p>
          </div>
          <Button variant="outline" className="border-cyan-500/30 bg-cyan-500/10 text-cyan-200" onClick={() => onNavigate?.("reviews")}>
            Open reviews
          </Button>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-[1.6fr_160px_180px_120px]">
          <Input value={draft.title} onChange={(e) => setDraft((current) => ({ ...current, title: e.target.value }))} placeholder="New artifact title" />
          <select
            value={draft.type}
            onChange={(e) => setDraft((current) => ({ ...current, type: e.target.value as ArtifactType }))}
            className="rounded-xl border border-white/10 bg-black/30 px-3 text-sm text-slate-200"
          >
            {artifactTypes.map((type) => (
              <option key={type} value={type}>{type.replace("_", " ")}</option>
            ))}
          </select>
          <select
            value={draft.linkedSprintId}
            onChange={(e) => setDraft((current) => ({ ...current, linkedSprintId: e.target.value }))}
            className="rounded-xl border border-white/10 bg-black/30 px-3 text-sm text-slate-200"
          >
            <option value="">No sprint link</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
          <Button onClick={() => void handleCreate()} disabled={isSaving || !draft.title.trim()}>
            Create
          </Button>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <section className="rounded-[28px] border border-white/[0.08] bg-white/[0.03] p-5">
          <div className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-black/20 px-3">
            <Search className="h-4 w-4 text-slate-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search artifacts"
              className="border-0 bg-transparent px-0 focus-visible:ring-0"
            />
          </div>

          <div className="mt-4 space-y-3">
            {(isLoading ? [] : filtered).map((artifact) => (
              <button
                key={artifact.id}
                onClick={() => setSelectedId(artifact.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  selectedId === artifact.id ? "border-cyan-400/40 bg-cyan-500/10" : "border-white/[0.06] bg-white/[0.02]"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-white">{artifact.title}</p>
                  <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-400">
                    v{artifact.version}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-400">{artifact.summary}</p>
                <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
                  <span>{artifact.type.replace("_", " ")}</span>
                  <span>•</span>
                  <span>{artifact.status.replace("_", " ")}</span>
                </div>
              </button>
            ))}
            {!isLoading && filtered.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/10 p-5 text-sm text-slate-500">
                No artifacts match this filter.
              </div>
            )}
          </div>
        </section>

        <section className="rounded-[28px] border border-white/[0.08] bg-white/[0.03] p-6">
          {!editor ? (
            <div className="flex min-h-[420px] items-center justify-center rounded-[24px] border border-dashed border-white/10 text-slate-500">
              Select an artifact to edit.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <FileText className="h-4 w-4" />
                    <span className="text-xs uppercase tracking-[0.22em]">Editor</span>
                  </div>
                  <Input
                    value={editor.title}
                    onChange={(e) => setEditor((current) => current ? { ...current, title: e.target.value } : current)}
                    className="mt-3 h-12 border-white/10 bg-black/20 text-lg font-semibold text-white"
                  />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-200" onClick={() => void generateArtifact(editor.id)} disabled={isSaving}>
                    <Wand2 className="mr-2 h-4 w-4" />
                    Regenerate
                  </Button>
                  <Button variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-200" onClick={() => void publishArtifact(editor.id)} disabled={isSaving}>
                    <Send className="mr-2 h-4 w-4" />
                    Publish
                  </Button>
                  <Button onClick={() => void handleSave()} disabled={isSaving}>Save</Button>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <Input value={editor.type} readOnly className="border-white/10 bg-black/20 text-slate-300" />
                <Input value={editor.status} readOnly className="border-white/10 bg-black/20 text-slate-300" />
                <Input value={`Linked sprint: ${editor.linkedSprintId ?? "none"}`} readOnly className="border-white/10 bg-black/20 text-slate-300" />
              </div>

              <Textarea
                value={editor.summary}
                onChange={(e) => setEditor((current) => current ? { ...current, summary: e.target.value } : current)}
                className="min-h-[88px] border-white/10 bg-black/20 text-slate-200"
              />

              <Textarea
                value={editor.content}
                onChange={(e) => setEditor((current) => current ? { ...current, content: e.target.value } : current)}
                className="min-h-[420px] border-white/10 bg-black/30 font-mono text-sm text-slate-200"
              />

              <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-sm text-cyan-100">
                <div className="flex items-center gap-2 font-medium">
                  <Sparkles className="h-4 w-4" />
                  Artifact lineage
                </div>
                <p className="mt-2 text-cyan-50/80">
                  This draft stays connected to sprint context and increments its version whenever structure or status changes.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
