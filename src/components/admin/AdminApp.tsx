"use client";

import type { Session } from "@supabase/supabase-js";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { brand } from "@/brand";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { OutfitForm } from "./OutfitForm";
import { OutfitList } from "./OutfitList";

type Access = "checking" | "signed-out" | "not-admin" | "admin";

export function AdminApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [access, setAccess] = useState<Access>("checking");
  // Bumped after a save so the list reloads.
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const check = async (next: Session | null) => {
      setSession(next);
      if (!next) return setAccess("signed-out");
      const { data } = await supabaseBrowser.rpc("is_admin");
      setAccess(data === true ? "admin" : "not-admin");
    };
    supabaseBrowser.auth.getSession().then(({ data }) => check(data.session));
    const { data } = supabaseBrowser.auth.onAuthStateChange((_event, next) => {
      // Defer: Supabase asks that no other calls run inside this callback.
      setTimeout(() => check(next));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const onSaved = useCallback(() => setVersion((value) => value + 1), []);

  return (
    <div className="mx-auto max-w-5xl">
      <header className="flex flex-wrap items-baseline justify-between gap-3 border-b border-ink/15 pb-4">
        <h1 className="font-display text-3xl">{brand.name} · Admin</h1>
        <div className="flex items-center gap-3 text-sm">
          <a href="/" className="underline underline-offset-4">
            View store
          </a>
          {session && (
            <button
              type="button"
              onClick={() => supabaseBrowser.auth.signOut()}
              className="min-h-11 cursor-pointer rounded-full border border-ink/25 px-4 font-semibold hover:border-ink"
            >
              Sign out
            </button>
          )}
        </div>
      </header>

      {access === "checking" && <p className="mt-8 text-ink-soft">Checking your sign-in…</p>}
      {access === "signed-out" && <SignIn />}
      {access === "not-admin" && (
        <p className="mt-8 max-w-prose">
          You are signed in as <strong>{session?.user.email}</strong>, but that email is not on the admin list. Add it
          to <code>public.admins</code> in Supabase (see supabase/admin.sql).
        </p>
      )}
      {access === "admin" && session && (
        <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_22rem] lg:items-start">
          <OutfitForm session={session} onSaved={onSaved} />
          <OutfitList session={session} version={version} />
        </div>
      )}
    </div>
  );
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setStatus("sending");
    const { error: failure } = await supabaseBrowser.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/admin`, shouldCreateUser: true },
    });
    if (failure) {
      setError(failure.message);
      setStatus("error");
    } else {
      setStatus("sent");
    }
  };

  if (status === "sent") {
    return (
      <p className="mt-8 max-w-prose" role="status">
        Check <strong>{email}</strong> for a sign-in link. Open it on this device and you will come back here signed in.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 grid max-w-sm gap-3">
      <h2 className="text-xl font-semibold">Sign in</h2>
      <p className="text-sm text-ink-soft">We will email you a sign-in link. No password needed.</p>
      <label className="grid gap-1 text-sm font-semibold">
        Email
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="min-h-11 rounded-md border border-ink/25 bg-white/60 px-3 font-normal"
        />
      </label>
      <button
        type="submit"
        disabled={status === "sending"}
        className="min-h-11 cursor-pointer rounded-full bg-ink px-5 text-sm font-semibold text-wall disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Email me a link"}
      </button>
      {status === "error" && (
        <p role="alert" className="text-sm text-[#a3361f]">
          {error}
        </p>
      )}
    </form>
  );
}
