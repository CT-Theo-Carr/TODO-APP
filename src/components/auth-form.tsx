"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type AuthMode = "sign-in" | "sign-up";

async function readAuthError(response: Response) {
  const body = (await response.json().catch(() => null)) as
    | { message?: string; error?: string }
    | null;

  return body?.message ?? body?.error ?? "Authentication failed.";
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const isSignUp = mode === "sign-up";

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const name = String(formData.get("name") ?? "");

    try {
      const response = await fetch(
        isSignUp ? "/api/auth/sign-up/email" : "/api/auth/sign-in/email",
        {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify(
            isSignUp ? { email, password, name } : { email, password },
          ),
        },
      );

      if (!response.ok) {
        setError(await readAuthError(response));
        setPending(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Could not reach the authentication service. Please try again.");
      setPending(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-6 py-10">
      <div className="mb-8">
        <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-700 text-lg font-semibold text-white shadow-sm">
          T
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-stone-950 dark:text-stone-50">
          {isSignUp ? "Create your workspace" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm text-stone-600 dark:text-zinc-400">
          {isSignUp
            ? "Start a shared category and invite teammates who already have an account."
            : "Sign in to your categories, shared tasks, and calm little command center."}
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        method="post"
        className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
      >
        {isSignUp ? (
          <label className="block">
            <span className="text-sm font-medium text-stone-700 dark:text-zinc-300">Name</span>
            <input
              name="name"
              required
              autoComplete="name"
              className="mt-2 h-11 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm outline-none transition focus:border-emerald-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-emerald-600"
            />
          </label>
        ) : null}

        <label className="block">
          <span className="text-sm font-medium text-stone-700 dark:text-zinc-300">Email</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="mt-2 h-11 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm outline-none transition focus:border-emerald-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-emerald-600"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-stone-700 dark:text-zinc-300">Password</span>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={isSignUp ? "new-password" : "current-password"}
            className="mt-2 h-11 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm outline-none transition focus:border-emerald-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-emerald-600"
          />
        </label>

        {error ? (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="h-11 w-full rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          {pending ? "Working..." : isSignUp ? "Create account" : "Sign in"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-stone-600 dark:text-zinc-400">
        {isSignUp ? "Already have an account?" : "New here?"}{" "}
        <Link
          href={isSignUp ? "/sign-in" : "/sign-up"}
          className="font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400"
        >
          {isSignUp ? "Sign in" : "Create one"}
        </Link>
      </p>
    </div>
  );
}
