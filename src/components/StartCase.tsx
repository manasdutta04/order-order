"use client";

import { useRouter } from "next/navigation";
import { resetTrial, submitClip, submitText } from "@/lib/court/trial";
import { unlockVoice } from "@/lib/court/voice";
import { Composer } from "./Composer";
import { LanguageSelect } from "./Pickers";

const EXAMPLES = [
  "Naye Jordans, 12 hazaar ke. Sale chal rahi hai.",
  "A new laptop for ₹70,000. Mine died and I work from home.",
  "iPhone upgrade, 1.3 lakh, EMI pe.",
];

/** The front door: say it here and the trial begins. */
export function StartCase() {
  const router = useRouter();

  function begin(go: () => void) {
    resetTrial();
    unlockVoice();
    go();
    router.push("/trial");
  }

  return (
    <div>
      <Composer
        label="What are you about to buy?"
        placeholder="What are you about to buy, for how much, and why?"
        submitLabel="Start the trial"
        onText={(t) => begin(() => submitText(t))}
        onClip={(c) => begin(() => void submitClip(c))}
      />
      <LanguageSelect className="mt-4" />
      <div className="mt-6">
        <p className="font-semibold">Or try one of these</p>
        <ul className="mt-1">
          {EXAMPLES.map((e) => (
            <li key={e}>
              <button
                type="button"
                onClick={() => begin(() => submitText(e))}
                className="py-1.5 text-left underline decoration-ink/40 underline-offset-4 hover:decoration-ink"
              >
                {e}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
