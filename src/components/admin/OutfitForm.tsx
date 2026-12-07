"use client";

import type { Session } from "@supabase/supabase-js";
import {
  cloneElement,
  useEffect,
  useId,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactElement,
} from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement>;
import { refreshCatalogue } from "@/app/admin/actions";
import { brand } from "@/brand";
import type { Outfit } from "@/data/types";
import { previewPathFor } from "@/lib/photo-paths";
import { preparePhoto, type PreparedPhoto } from "@/lib/prepare-photo";
import { PHOTO_BUCKET, supabaseBrowser } from "@/lib/supabase-browser";
import { PocketPicker } from "./PocketPicker";

type Kind = "shirt_front" | "shirt_back" | "trousers" | "model";

const photoFields: { kind: Kind; label: string; required: boolean }[] = [
  { kind: "shirt_front", label: "Shirt, front (with the pocket patch)", required: true },
  { kind: "shirt_back", label: "Shirt, back (optional)", required: false },
  { kind: "trousers", label: "Trousers", required: true },
  {
    kind: "model",
    label: "Model wearing the set (optional, for Try it on: same man, pose and framing as the base photo)",
    required: false,
  },
];

const blank = {
  name: "",
  place: "",
  price: "",
  shirtColour: "",
  trouserPattern: "",
  fabric: "Cotton shirt, Ankara wax-print cotton trousers",
  fit: "Relaxed straight",
  madeIn: "Nigeria",
  shirtSizes: "S, M, L, XL",
  waistSizes: "30, 32, 34, 36, 38",
  published: true,
};

type Fields = typeof blank;

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/^the\s+/, "")
    .replace(/\s+set$/, "")
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const list = (text: string) =>
  text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export function OutfitForm({ session, onSaved }: { session: Session; onSaved: () => void }) {
  const [fields, setFields] = useState<Fields>(blank);
  const [photos, setPhotos] = useState<Partial<Record<Kind, PreparedPhoto>>>({});
  const [patch, setPatch] = useState<Outfit["patch"] | null>(null);
  const [status, setStatus] = useState<{ kind: "idle" | "saving" | "saved" | "error"; message?: string }>({
    kind: "idle",
  });
  // Resetting the form clears the file inputs too.
  const [formKey, setFormKey] = useState(0);

  useEffect(() => () => Object.values(photos).forEach((photo) => URL.revokeObjectURL(photo.url)), [photos]);

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => setFields((current) => ({ ...current, [key]: value }));

  const choosePhoto = async (kind: Kind, file: File | undefined) => {
    if (!file) return setPhotos(({ [kind]: _, ...rest }) => rest);
    try {
      const photo = await preparePhoto(file);
      setPhotos((current) => ({ ...current, [kind]: photo }));
      if (kind === "shirt_front") setPatch(null);
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "Could not read that photo." });
    }
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    const slug = slugify(fields.name);
    const price = Number(fields.price.replace(/[^\d]/g, ""));
    const problem =
      !slug
        ? "Give the set a name."
        : !price
          ? "Enter a price in naira."
          : !photos.shirt_front || !photos.trousers
            ? "Add the shirt-front and trousers photos."
            : !patch || patch.width < 0.02 || patch.height < 0.02
              ? "Drag a box around the pocket patch on the shirt-front photo."
              : null;
    if (problem) return setStatus({ kind: "error", message: problem });

    setStatus({ kind: "saving", message: "Uploading photos…" });
    const uploaded: string[] = [];
    try {
      const { data: store, error: storeError } = await supabaseBrowser
        .from("stores")
        .select("id")
        .eq("slug", brand.storeSlug)
        .single();
      if (storeError) throw new Error(`Could not find the store: ${storeError.message}`);

      const { data: taken } = await supabaseBrowser
        .from("outfits")
        .select("id")
        .eq("store_id", store.id)
        .eq("slug", slug)
        .maybeSingle();
      if (taken) throw new Error(`There is already a set at /outfits/${slug}. Choose another name.`);

      // A fresh file name each time, so browsers and the CDN never show an old photo.
      const stamp = Date.now().toString(36);
      const images = [];
      for (const { kind } of photoFields) {
        const photo = photos[kind];
        if (!photo) continue;
        const path = `${slug}/${kind}-${stamp}.${photo.extension}`;
        for (const [file, at, type] of [
          [photo.file, path, photo.file.type],
          [photo.preview, previewPathFor(path), "image/jpeg"],
        ] as const) {
          const { error } = await supabaseBrowser.storage
            .from(PHOTO_BUCKET)
            .upload(at, file, { contentType: type, cacheControl: "31536000" });
          if (error) throw new Error(`Could not upload a photo: ${error.message}`);
          uploaded.push(at);
        }
        const url = supabaseBrowser.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
        images.push({ kind, url, width: photo.width, height: photo.height });
      }

      setStatus({ kind: "saving", message: "Saving the set…" });
      const { data: last } = await supabaseBrowser
        .from("outfits")
        .select("sort")
        .eq("store_id", store.id)
        .order("sort", { ascending: false })
        .limit(1)
        .maybeSingle();

      const { data: outfit, error: outfitError } = await supabaseBrowser
        .from("outfits")
        .insert({
          store_id: store.id,
          slug,
          name: fields.name.trim(),
          // One word fits the wall best: the first word of the name, if none is given.
          place: fields.place.trim() || fields.name.replace(/^the\s+/i, "").trim().split(/\s+/)[0],
          price,
          shirt_colour: fields.shirtColour.trim(),
          trouser_pattern: fields.trouserPattern.trim(),
          fabric: fields.fabric.trim(),
          fit: fields.fit.trim(),
          made_in: fields.madeIn.trim(),
          shirt_sizes: list(fields.shirtSizes),
          waist_sizes: list(fields.waistSizes),
          patch,
          sort: (last?.sort ?? 0) + 1,
          published: fields.published,
        })
        .select("id")
        .single();
      if (outfitError) throw new Error(`Could not save the set: ${outfitError.message}`);

      const { error: imageError } = await supabaseBrowser
        .from("outfit_images")
        .insert(images.map((image) => ({ ...image, outfit_id: outfit.id })));
      if (imageError) {
        await supabaseBrowser.from("outfits").delete().eq("id", outfit.id);
        throw new Error(`Could not save the photos: ${imageError.message}`);
      }

      const fresh = await refreshCatalogue(session.access_token).catch(() => false);
      const where = fields.published ? `Saved. It is on the rail at /outfits/${slug}` : "Saved as a draft";
      setStatus({ kind: "saved", message: fresh ? `${where}.` : `${where}; the store shows it within the hour.` });
      setFields(blank);
      setPhotos({});
      setPatch(null);
      setFormKey((key) => key + 1);
      onSaved();
    } catch (error) {
      if (uploaded.length) await supabaseBrowser.storage.from(PHOTO_BUCKET).remove(uploaded);
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "Something went wrong." });
    }
  };

  const saving = status.kind === "saving";

  return (
    <form key={formKey} onSubmit={save} className="grid gap-6" noValidate>
      <h2 className="text-xl font-semibold">Add a set</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" hint="For example, Sunset Geo Set">
          <input required value={fields.name} onChange={(e) => set("name", e.target.value)} className={input} />
        </Field>
        <Field label="Price (₦)">
          <input
            required
            inputMode="numeric"
            value={fields.price}
            onChange={(e) => set("price", e.target.value)}
            className={input}
          />
        </Field>
        <Field label="Word on the wall" hint="One short word, such as Sunset. Leave empty to use the first word of the name">
          <input value={fields.place} onChange={(e) => set("place", e.target.value)} className={input} />
        </Field>
        <Field label="Shirt colour">
          <input value={fields.shirtColour} onChange={(e) => set("shirtColour", e.target.value)} className={input} />
        </Field>
        <Field label="Trouser pattern" hint="For example, orange and navy geometric">
          <input
            value={fields.trouserPattern}
            onChange={(e) => set("trouserPattern", e.target.value)}
            className={input}
          />
        </Field>
        <Field label="Fabric">
          <input value={fields.fabric} onChange={(e) => set("fabric", e.target.value)} className={input} />
        </Field>
        <Field label="Fit">
          <input value={fields.fit} onChange={(e) => set("fit", e.target.value)} className={input} />
        </Field>
        <Field label="Made in">
          <input value={fields.madeIn} onChange={(e) => set("madeIn", e.target.value)} className={input} />
        </Field>
        <Field label="Shirt sizes" hint="Separate with commas">
          <input value={fields.shirtSizes} onChange={(e) => set("shirtSizes", e.target.value)} className={input} />
        </Field>
        <Field label="Waist sizes" hint="Separate with commas">
          <input value={fields.waistSizes} onChange={(e) => set("waistSizes", e.target.value)} className={input} />
        </Field>
      </div>

      <fieldset className="grid gap-4">
        <legend className="mb-2 font-semibold">Photos</legend>
        <p className="text-sm text-ink-soft">
          Use photos with the background already removed (PNG or WebP). They are shrunk to 900px wide before upload.
        </p>
        <div className="grid gap-5">
          {photoFields.map(({ kind, label, required }) => {
            const photo = photos[kind];
            return (
              <div key={kind} className="grid content-start gap-2">
                <label className="grid gap-1 text-sm font-semibold">
                  {label}
                  <input
                    type="file"
                    accept="image/png,image/webp,image/jpeg"
                    required={required}
                    data-kind={kind}
                    onChange={(e) => choosePhoto(kind, e.target.files?.[0])}
                    className="text-sm font-normal file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-full file:border file:border-ink/25 file:bg-transparent file:px-4"
                  />
                </label>
                {photo && kind !== "shirt_front" && (
                  // eslint-disable-next-line @next/next/no-img-element -- a local preview before upload
                  <img src={photo.url} alt="" className="checker h-40 w-auto self-start object-contain" />
                )}
                {photo && !photo.looksCutOut && (
                  <p className="text-sm text-[#a3361f]">
                    This photo still seems to have its background. It will look like a box on the rail.
                  </p>
                )}
              </div>
            );
          })}
        </div>
        {photos.shirt_front && <PocketPicker src={photos.shirt_front.url} patch={patch} onChange={setPatch} />}
      </fieldset>

      <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
        <input
          type="checkbox"
          checked={fields.published}
          onChange={(e) => set("published", e.target.checked)}
          className="size-5 accent-ink"
        />
        Put it on the rail now
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="min-h-11 cursor-pointer rounded-full bg-ink px-6 text-sm font-semibold text-wall disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save set"}
        </button>
        {status.message && (
          <p
            role={status.kind === "error" ? "alert" : "status"}
            className={status.kind === "error" ? "text-sm text-[#a3361f]" : "text-sm"}
          >
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
}

const input = "min-h-11 w-full rounded-md border border-ink/25 bg-white/60 px-3 font-normal";

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactElement<InputProps> }) {
  const id = useId();
  return (
    <div className="grid content-start gap-1 text-sm">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {cloneElement(children, { id, "aria-describedby": hint ? `${id}-hint` : undefined })}
      {hint && (
        <span id={`${id}-hint`} className="text-xs text-ink-soft">
          {hint}
        </span>
      )}
    </div>
  );
}
