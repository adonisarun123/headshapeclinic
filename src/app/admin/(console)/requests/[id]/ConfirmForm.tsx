"use client";

import { useActionState } from "react";
import { confirmRequest } from "../../../actions";

export function ConfirmForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(confirmRequest, { error: "" });
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      {state.error && <p role="alert" className="field-error">{state.error}</p>}
      <div>
        <label htmlFor="when" className="field-label">Agreed date and time (IST)</label>
        <input id="when" name="when" type="datetime-local" required className="field-input" />
      </div>
      <fieldset>
        <legend className="field-label">Mode</legend>
        <label className="mr-4"><input type="radio" name="mode" value="in_person" required /> In person</label>
        <label><input type="radio" name="mode" value="video" /> Video</label>
      </fieldset>
      <button disabled={pending} className="btn btn-dark">{pending ? "Saving…" : "Mark confirmed"}</button>
      <p className="text-sm text-muted">Only mark confirmed after you have agreed the time with the family.</p>
    </form>
  );
}
