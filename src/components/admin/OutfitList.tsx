"use client";

import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { refreshCatalogue } from "@/app/admin/actions";
import { brand, formatPrice } from "@/brand";
import { previewPathFor } from "@/lib/photo-paths";
import { PHOTO_BUCKET, supabaseBrowser } from "@/lib/supabase-browser";

type Row = {
  id: string;
  slug: string;
  name: string;
  price: number;
  published: boolean;
  outfit_images: { url: string }[];
};

/** Storage path of an uploaded photo, or null for the demo photos in /public. */
const storagePath = (url: string) => url.split(`/storage/v1/object/public/${PHOTO_BUCKET}/`)[1] ?? null;

export function OutfitList({ session, version }: { session: Session; version: number }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let live = true;
    supabaseBrowser
      .from("outfits")
      .select("id, slug, name, price, published, sort, outfit_images (url), stores!inner (slug)")
      .eq("stores.slug", brand.storeSlug)
      .order("sort")
      .then(({ data, error: failure }) => {
        if (!live) return;
        if (failure) setError(failure.message);
        else setRows(data as unknown as Row[]);
      });
    return () => {
      live = false;
    };
  }, [version, reload]);

  const run = async (id: string, work: () => Promise<{ error: { message: string } | null }>) => {
    setBusy(id);
    setError("");
    setNote("");
    const { error: failure } = await work();
    if (failure) setError(failure.message);
    else if (!(await refreshCatalogue(session.access_token).catch(() => false)))
      setNote("Saved; the store shows the change within the hour.");
    setBusy(null);
    setReload((value) => value + 1);
  };

  const togglePublished = (row: Row) =>
    run(row.id, async () =>
      supabaseBrowser.from("outfits").update({ published: !row.published }).eq("id", row.id),
    );

  const remove = (row: Row) => {
    if (!window.confirm(`Delete ${row.name}? This cannot be undone.`)) return;
    run(row.id, async () => {
      const result = await supabaseBrowser.from("outfits").delete().eq("id", row.id);
      if (result.error) return result;
      const paths = row.outfit_images
        .map((image) => storagePath(image.url))
        .filter((path): path is string => path !== null)
        .flatMap((path) => [path, previewPathFor(path)]);
      if (paths.length) await supabaseBrowser.storage.from(PHOTO_BUCKET).remove(paths);
      return result;
    });
  };

  return (
    <section aria-labelledby="sets-heading" className="grid gap-3">
      <h2 id="sets-heading" className="text-xl font-semibold">
        Your sets
      </h2>
      {error && (
        <p role="alert" className="text-sm text-[#a3361f]">
          {error}
        </p>
      )}
      {note && (
        <p role="status" className="text-sm text-ink-soft">
          {note}
        </p>
      )}
      {!rows && !error && <p className="text-sm text-ink-soft">Loading…</p>}
      {rows?.length === 0 && <p className="text-sm text-ink-soft">No sets yet.</p>}
      <ul className="grid gap-2">
        {rows?.map((row) => (
          <li key={row.id} className="grid gap-2 rounded-lg border border-ink/15 bg-wall-light/60 p-3">
            <div className="flex items-baseline justify-between gap-2">
              <a href={`/outfits/${row.slug}`} className="font-serif text-lg italic underline-offset-4 hover:underline">
                {row.name}
              </a>
              <span className="text-sm">{formatPrice(row.price)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className={row.published ? "" : "text-ink-soft"}>{row.published ? "On the rail" : "Draft"}</span>
              <span className="grow" />
              <button
                type="button"
                disabled={busy === row.id}
                onClick={() => togglePublished(row)}
                className="min-h-11 cursor-pointer rounded-full border border-ink/25 px-4 font-semibold hover:border-ink disabled:opacity-60"
              >
                {row.published ? "Take down" : "Publish"}
              </button>
              <button
                type="button"
                disabled={busy === row.id}
                onClick={() => remove(row)}
                aria-label={`Delete ${row.name}`}
                className="min-h-11 cursor-pointer rounded-full px-4 font-semibold text-[#a3361f] hover:underline disabled:opacity-60"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
