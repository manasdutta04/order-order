"use client";

import { useRouter } from "next/navigation";
import { askForKey, useKey, withKey } from "@/lib/court/key";
import { useNow } from "@/lib/court/store";
import { resetTrial, submitClip, submitText } from "@/lib/court/trial";
import { unlockVoice } from "@/lib/court/voice";
import { Composer } from "./Composer";

const EXAMPLES = [
  { label: "Jordans on sale", text: "Naye Jordans, 12 hazaar ke. Sale chal rahi hai." },
  { label: "A laptop for work", text: "A new laptop for ₹70,000. Mine died and I work from home." },
  { label: "iPhone on EMI", text: "iPhone upgrade, 1.3 lakh, EMI pe." },
];

/** The front door: say it here and the trial begins. */
export function StartCase() {
  const router = useRouter();
  const missingKey = useKey() === null;
  const ready = useNow() !== null;

  function begin(go: () => void) {
    resetTrial();
    unlockVoice();
    go();
    router.push("/trial");
  }

  return (
    <div>
      <Composer
        pickLanguage
        label="What are you about to buy?"
        placeholder="What are you about to buy, for how much, and why?"
        submitLabel="Start"
        onText={(t) => begin(() => submitText(t))}
        onClip={(c) => begin(() => void submitClip(c))}
      />
      <ul aria-label="Example cases" className="no-bar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
        {EXAMPLES.map((e) => (
          <li key={e.label}>
            <button
              type="button"
              title={e.text}
              onClick={() => withKey(() => begin(() => submitText(e.text)))}
              className="btn !min-h-11 bg-ink/10 !px-4 !font-semibold hover:bg-ink/20"
            >
              {e.label}
            </button>
          </li>
        ))}
      </ul>
      {ready && missingKey && (
        <p className="mt-4">
          Runs on your own Sarvam key.{" "}
          <button type="button" onClick={() => askForKey()} className="font-semibold underline underline-offset-4">
            Add your key
          </button>
        </p>
      )}
    </div>
  );
}
