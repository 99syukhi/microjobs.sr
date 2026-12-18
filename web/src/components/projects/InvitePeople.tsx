"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { inviteToProject } from "@/app/actions/project";
import { Button } from "@/components/ui/Button";
import { getInitials } from "@/lib/chat";

type Person = {
  id: string;
  name: string;
  location: string | null;
  skills: string[];
};

const SEARCH_DELAY = 300;

export function InvitePeople({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [people, setPeople] = useState<Person[] | null>(null);
  const [inviting, setInviting] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/projects/${projectId}/candidates?q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );

        if (!response.ok) throw new Error();
        setPeople(await response.json());
        setError("");
      } catch {
        if (!controller.signal.aborted) {
          setError("Something went wrong. Please try again.");
        }
      }
    }, SEARCH_DELAY);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [projectId, query]);

  async function invite(person: Person) {
    setInviting(person.id);
    setError("");

    const result = await inviteToProject(projectId, person.id).catch(() => null);

    if (result?.success) {
      setPeople((current) => current?.filter(({ id }) => id !== person.id) ?? null);
      router.refresh();
    } else {
      setError(result?.error ?? "Something went wrong. Please try again.");
    }

    setInviting(null);
  }

  return (
    <section className="mt-6 rounded-2xl border border-line bg-white p-6">
      <h2 className="font-display text-xl text-ink">Invite more people</h2>

      <label className="mt-4 flex h-11 items-center gap-3 rounded-xl border border-line-strong px-4 focus-within:border-emerald-700">
        <Search size={17} className="shrink-0 text-ink-muted" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search people, skills, or locations..."
          aria-label="Search people, skills, or locations..."
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
        />
      </label>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {people?.length === 0 && (
        <p className="mt-4 text-sm text-ink-muted">Nobody found to invite.</p>
      )}

      <ul className="mt-2 divide-y divide-line">
        {people?.map((person) => (
          <li key={person.id} className="flex items-center gap-4 py-3">
            <span
              aria-hidden="true"
              data-no-translate
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-sm font-semibold text-emerald-800"
            >
              {getInitials(person.name)}
            </span>

            <div className="min-w-0 flex-1" data-no-translate>
              <p className="truncate text-sm font-medium text-ink">{person.name}</p>
              <p className="truncate text-xs text-ink-muted">
                {[person.location, person.skills.slice(0, 4).join(", ")]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>

            <Button
              type="button"
              variant="secondary"
              disabled={inviting !== null}
              onClick={() => invite(person)}
            >
              Invite
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
