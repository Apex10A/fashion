import Link from "next/link";
import { brand } from "@/brand";
import type { Store } from "@/data/outfits";
import { Catalogue } from "./Catalogue";
import { HookBar } from "./HookBar";
import { BackToSets, OpenSetProvider } from "./OpenSet";
import { StoreProvider } from "./StoreContext";
import { StoreInfo } from "./StoreInfo";
import { ViewToggle } from "./ViewToggle";

/** The whole store. An outfit page is the same page with that outfit pulled out. */
export function StorePage({
  store,
  openSlug,
}: {
  store: Store;
  openSlug?: string;
}) {
  const { outfits, whatsapp } = store;
  return (
    <StoreProvider whatsapp={whatsapp}>
      <OpenSetProvider initiallyOpen={Boolean(openSlug)}>
        <div className="flex min-h-svh flex-col overflow-x-clip bg-wall">
          {/* A fixed height, so the rail's room can slide up underneath it (see Catalogue). */}
          <header className="relative z-10 flex h-(--header-h) flex-wrap content-center items-center justify-between gap-x-4 gap-y-3 px-5 pt-2 md:flex-nowrap md:px-10 md:pt-2">
            {/* Only while a set is open, in place of the view switch: phones put it on row two, wider screens first. */}
            <BackToSets />
            <div className="md:flex md:items-baseline md:gap-6">
              <p className="font-display text-2xl leading-none md:text-3xl">
                <Link href="/">{brand.name}</Link>
              </p>
              {/* Left out on phones: no room beside the hook and view switch. */}
              <p className="mt-1 hidden text-xs text-ink-soft sm:block md:mt-0 md:text-sm">
                {brand.season}
              </p>
            </div>
            {/* On phones the view switch takes its own row, so it has room for words. Hidden while a set is open: both views open it the same way. */}
            <div className="contents md:ml-auto md:flex md:items-center md:gap-2">
              <HookBar outfits={outfits} />
              <ViewToggle />
            </div>
          </header>
          <main className="flex flex-1 flex-col">
            <h1 className="sr-only">
              {brand.name}: {brand.tagline}
            </h1>
            {/* Keyed so following a link to another outfit opens that one. */}
            <Catalogue
              key={openSlug ?? ""}
              outfits={outfits}
              openSlug={openSlug}
            />
            <StoreInfo />
          </main>
          <Footer whatsapp={whatsapp} />
        </div>
      </OpenSetProvider>
    </StoreProvider>
  );
}

/** "+234 816 086 2773" from "2348160862773". */
const displayNumber = (digits: string) =>
  digits.length === 13
    ? `+${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`
    : `+${digits}`;

function Footer({ whatsapp }: { whatsapp: string }) {
  return (
    <footer className="border-t border-ink/15 bg-wall-light px-5 pt-6 pb-8 text-sm md:px-10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <p className="font-display text-2xl leading-none">{brand.name}</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-ink-soft">
          <li>{brand.city}</li>
          <li>
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-ink"
            >
              WhatsApp {displayNumber(whatsapp)}
            </a>
          </li>
          {brand.instagram && (
            <li>
              <a
                href={`https://instagram.com/${brand.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-ink"
              >
                @{brand.instagram}
              </a>
            </li>
          )}
          <li>{brand.imageNote}</li>
        </ul>
      </div>
    </footer>
  );
}
