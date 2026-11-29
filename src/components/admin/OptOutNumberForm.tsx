"use client";

import { useActionState } from "react";
import { optOutTextNumber } from "@/lib/admin-actions";

export function OptOutNumberForm() {
  const [state, action, pending] = useActionState(optOutTextNumber, { status: "idle", message: "" });
  return (
    <form action={action} className="rounded-3xl border border-sand bg-paper p-5">
      <h2 className="font-serif text-2xl">Opt out a number</h2>
      <p className="mt-2 text-sm leading-relaxed text-moss">
        Someone replied STOP, or asked by phone or email to stop texts? Enter the number. Every signup with that number is marked opted out.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input className="control mt-0" name="phone" type="tel" inputMode="tel" placeholder="(202) 555-0123" aria-label="Phone number to opt out" maxLength={30} required />
        <button className="btn btn-secondary" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Mark opted out"}
        </button>
      </div>
      {state.message ? (
        <p role="status" className={`mt-3 text-sm font-medium ${state.status === "error" ? "text-danger" : "text-pine"}`}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
