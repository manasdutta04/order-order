"use client";

import { useEffect, useId, useRef, useState } from "react";
import { checkKey } from "@/lib/court/client";
import { errorMessage } from "@/lib/court/errors";
import { closeAsk, getKey, setKey, useAsk } from "@/lib/court/key";
import { useCourt } from "@/lib/court/store";
import { KEY_SHAPE } from "@/lib/court/types";
import { unlockVoice } from "@/lib/court/voice";
import { ArrowIcon, CloseIcon } from "./Icons";
import { JudgePortrait } from "./JudgePortrait";

export const GET_KEY_URL = "https://indus.sarvam.ai/key-management";

/** Opens whenever something needs Sarvam and there is no working key yet. */
export function KeyDialog() {
  const ask = useAsk();
  const { judge } = useCourt();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (ask) {
      dialog.current?.showModal();
      // The browser would pick the link above the field.
      dialog.current?.querySelector("input")?.focus();
    } else {
      dialog.current?.close();
    }
  }, [ask]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="key-title"
      onClose={closeAsk}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAsk();
      }}
      className="key-dialog m-auto w-[min(100%,33rem)] max-w-none overflow-hidden rounded-[2rem] bg-white p-0 text-ink max-sm:mb-0 max-sm:w-full max-sm:rounded-b-none"
    >
      {ask && (
        <>
          <div className="flex items-end justify-between gap-2 overflow-hidden bg-accent pl-6 sm:pl-8">
            <h2 id="key-title" className="display self-center py-7 text-5xl sm:text-6xl">
              Bring your own key
            </h2>
            <JudgePortrait judge={judge} className="-mb-1 w-36 shrink-0 self-end pr-2 sm:w-44" />
          </div>
          <KeyForm
            onDone={() => {
              closeAsk();
              ask.then?.();
            }}
          />
          <button
            type="button"
            aria-label="Close"
            onClick={closeAsk}
            className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-white hover:bg-mist"
          >
            <CloseIcon size={20} />
          </button>
        </>
      )}
    </dialog>
  );
}

function KeyForm({ onDone }: { onDone: () => void }) {
  const id = useId();
  const [text, setText] = useState("");
  const [shown, setShown] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    const key = text.trim();
    if (!KEY_SHAPE.test(key)) {
      setError("That does not look like an API key. Copy the whole key and paste it here.");
      return;
    }
    // Inside the tap, so the judge is allowed to speak after the check.
    unlockVoice();
    setChecking(true);
    setError(null);
    try {
      await checkKey(key);
      setKey(key);
      onDone();
    } catch (e) {
      setError(errorMessage(e));
      setChecking(false);
    }
  }

  return (
    <form
      className="p-6 sm:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        if (!checking) void save();
      }}
    >
      <p className="text-lg leading-snug">
        The judges run on Sarvam AI, using your key and your credits.{" "}
        <a href={GET_KEY_URL} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4">
          Get a key from Sarvam
        </a>
      </p>
      <label htmlFor={id} className="mt-6 block font-semibold">
        Sarvam API key
      </label>
      <div className="mt-2 flex h-14 items-center rounded-2xl bg-mist pl-4 ring-ink focus-within:ring-2">
        <input
          id={id}
          type={shown ? "text" : "password"}
          value={text}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={getKey() ? "Paste a new key" : "Paste your key"}
          aria-invalid={error !== null}
          aria-describedby={`${id}-note`}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          className="h-full min-w-0 flex-1 bg-transparent pt-0.5 text-lg outline-none placeholder:text-mute"
        />
        <button type="button" onClick={() => setShown(!shown)} className="h-full rounded-2xl px-4 font-semibold">
          {shown ? "Hide" : "Show"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 font-semibold text-skip">
          {error}
        </p>
      )}
      <p id={`${id}-note`} className="mt-3 text-mute">
        Saved in this browser and sent only to Sarvam. This app has no server, so nobody else sees it.
      </p>
      <button type="submit" className="btn btn-ink mt-6 w-full" disabled={checking || !text.trim()}>
        {checking ? "Checking with Sarvam" : "Save and continue"}
        {!checking && <ArrowIcon size={20} />}
      </button>
    </form>
  );
}
