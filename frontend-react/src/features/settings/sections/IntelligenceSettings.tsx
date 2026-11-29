
import { useEffect, useState } from "react";
import {
  BrainCircuit,
  Check,
  MessageSquareText,
  SlidersHorizontal,
  Sparkles,
  Save,
} from "lucide-react";

import type {
  IntelligencePreferences,
  ResponseStyle,
  ResponseTone,
} from "../types";

type IntelligenceSettingsProps = {
  preferences: IntelligencePreferences;
  onChange: (preferences: IntelligencePreferences) => void;
};

const responseStyles: {
  id: ResponseStyle;
  label: string;
  description: string;
}[] = [
  {
    id: "balanced",
    label: "Balanced",
    description: "A natural mix of clarity and detail.",
  },
  {
    id: "concise",
    label: "Concise",
    description: "Straight to the point. Less unnecessary text.",
  },
  {
    id: "detailed",
    label: "Detailed",
    description: "Thorough explanations with useful context.",
  },
];

const responseTones: {
  id: ResponseTone;
  label: string;
  description: string;
}[] = [
  {
    id: "friendly",
    label: "Friendly",
    description: "Warm, approachable and supportive.",
  },
  {
    id: "professional",
    label: "Professional",
    description: "Clear, polished and business-minded.",
  },
  {
    id: "casual",
    label: "Casual",
    description: "Relaxed and conversational.",
  },
  {
    id: "analytical",
    label: "Analytical",
    description: "Logical, precise and evidence-focused.",
  },
];

export default function IntelligenceSettings({
  preferences,
  onChange,
}: IntelligenceSettingsProps) {
  const update = (changes: Partial<IntelligencePreferences>) => {
    onChange({ ...preferences, ...changes });
  };

  // Custom instructions draft
  const [instructionsDraft, setInstructionsDraft] = useState(
    preferences.customInstructions
  );

  const [instructionsSaved, setInstructionsSaved] = useState(false);

  // Keep the draft in sync if saved preferences change externally.
  useEffect(() => {
    setInstructionsDraft(preferences.customInstructions);
    setInstructionsSaved(false);
  }, [preferences.customInstructions]);

  const hasUnsavedChanges =
    instructionsDraft !== preferences.customInstructions;

  const handleSaveInstructions = () => {
    if (!hasUnsavedChanges) return;

    onChange({
      ...preferences,
      customInstructions: instructionsDraft.trim(),
    });

    setInstructionsSaved(true);
  };

  return (
    <div className="space-y-6">
      {/* Response style */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BrainCircuit size={18} />
          </div>
          <div>
            <h2 className="text-sm font-semibold">Response style</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Choose how much detail AXION should provide.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {responseStyles.map((style) => {
            const selected = preferences.responseStyle === style.id;

            return (
              <button
                key={style.id}
                onClick={() => update({ responseStyle: style.id })}
                className={`flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition ${
                  selected
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/40"
                }`}
              >
                <div>
                  <p className="text-xs font-semibold">{style.label}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {style.description}
                  </p>
                </div>

                <div
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border"
                  }`}
                >
                  {selected && <Check size={12} />}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Response tone */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MessageSquareText size={18} />
          </div>
          <div>
            <h2 className="text-sm font-semibold">Conversation tone</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Set the personality AXION should use when communicating.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {responseTones.map((tone) => {
            const selected = preferences.responseTone === tone.id;

            return (
              <button
                key={tone.id}
                onClick={() => update({ responseTone: tone.id })}
                className={`rounded-xl border p-4 text-left transition ${
                  selected
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/40"
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold">{tone.label}</span>
                  {selected && (
                    <Check size={15} className="text-primary" />
                  )}
                </div>
                <p className="text-[10px] leading-relaxed text-muted-foreground">
                  {tone.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Creativity */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Sparkles size={18} />
          </div>
          <div>
            <h2 className="text-sm font-semibold">Creativity</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Adjust how exploratory or conservative responses should be.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground">Precise</span>
          <span className="text-sm font-semibold tabular-nums text-primary">
            {preferences.creativity}%
          </span>
          <span className="text-[10px] text-muted-foreground">Creative</span>
        </div>

        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={preferences.creativity}
          onChange={(event) =>
            update({ creativity: Number(event.target.value) })
          }
          className="mt-4 w-full cursor-pointer accent-primary"
          aria-label="Creativity level"
        />

        <div className="mt-3 flex justify-between text-[9px] text-muted-foreground">
          <span>Factual and focused</span>
          <span>Exploratory and imaginative</span>
        </div>
      </section>

      {/* Custom instructions */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <SlidersHorizontal size={18} />
          </div>
          <div>
            <h2 className="text-sm font-semibold">Custom instructions</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Tell AXION what it should keep in mind when responding.
            </p>
          </div>
        </div>

        <textarea
          value={instructionsDraft}
          onChange={(event) => {
            setInstructionsDraft(event.target.value);
            setInstructionsSaved(false);
          }}
          rows={5}
          maxLength={1500}
          placeholder="For example: Explain technical concepts step by step. Use practical examples. Avoid unnecessary repetition..."
          className="w-full resize-y rounded-xl border border-border bg-muted/30 p-4 text-xs leading-relaxed text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary"
        />

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-[10px] text-muted-foreground">
            {instructionsDraft.length}/1500 characters
          </p>

          <button
            type="button"
            onClick={handleSaveInstructions}
            disabled={!hasUnsavedChanges}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {instructionsSaved ? (
              <>
                <Check size={14} />
                Saved
              </>
            ) : (
              <>
                <Save size={14} />
                Save instructions
              </>
            )}
          </button>
        </div>

        {hasUnsavedChanges && (
          <p className="mt-3 text-[10px] text-muted-foreground">
            You have unsaved changes.
          </p>
        )}
      </section>
    </div>
  );
}
