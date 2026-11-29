
import { Keyboard, History, Trash2, AlertTriangle } from "lucide-react";
import { useState } from "react";

type ConversationSettingsProps = {
  enterToSend: boolean;
  onEnterToSendChange: (enabled: boolean) => void;
  onClearHistory: () => void;
};

export default function ConversationSettings({
  enterToSend,
  onEnterToSendChange,
  onClearHistory,
}: ConversationSettingsProps) {
  const [showConfirmation, setShowConfirmation] = useState(false);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Keyboard size={18} />
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-semibold">Enter to send</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Press Enter to send a message. Shift + Enter creates a new line.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={enterToSend}
            onClick={() => onEnterToSendChange(!enterToSend)}
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${
              enterToSend ? "bg-primary" : "bg-muted"
            }`}
          >
            <span
              className={`absolute top-1 size-4 rounded-full bg-white transition-all ${
                enterToSend ? "left-6" : "left-1"
              }`}
            />
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <History size={18} />
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-semibold">Conversation history</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Manage your saved conversations and remove your local chat history.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4">
          <div>
            <p className="text-xs font-semibold">Clear conversation history</p>
            <p className="mt-1 text-[10px] text-muted-foreground">
              This removes all conversations from this workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowConfirmation(true)}
            className="flex items-center gap-2 rounded-lg border border-destructive/30 px-3 py-2 text-xs font-medium text-destructive transition hover:bg-destructive/10"
          >
            <Trash2 size={14} />
            Clear history
          </button>
        </div>
      </section>

      {showConfirmation && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowConfirmation(false);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="clear-history-title"
            className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-2xl"
          >
            <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <AlertTriangle size={21} />
            </div>

            <h3 id="clear-history-title" className="text-sm font-semibold">
              Clear all conversations?
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              This action will remove all conversations from this workspace.
              You cannot undo this action.
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setShowConfirmation(false)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-medium transition hover:bg-accent"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  onClearHistory();
                  setShowConfirmation(false);
                }}
                className="rounded-lg bg-destructive px-4 py-2 text-xs font-medium text-white transition hover:opacity-90"
              >
                Clear history
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
