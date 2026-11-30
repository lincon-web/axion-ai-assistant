
import { useRegisterSW } from "virtual:pwa-register/react";
import { RefreshCw, X } from "lucide-react";

function PWAUpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      console.log("AXION service worker registered:", registration);
    },
    onRegisterError(error) {
      console.error("AXION service worker registration failed:", error);
    },
  });

  if (!needRefresh) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[100] w-[calc(100%-2.5rem)] max-w-sm">
      <div className="rounded-2xl border border-border bg-card p-4 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <RefreshCw size={19} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-foreground">
              AXION update available
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              A new version of AXION is ready. Update when you're ready to
              enjoy the latest improvements.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNeedRefresh(false)}
            aria-label="Dismiss update notification"
            className="rounded-lg p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setNeedRefresh(false)}
            className="rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition hover:bg-muted"
          >
            Later
          </button>

          <button
            type="button"
            onClick={() => updateServiceWorker(true)}
            className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-90"
          >
            <RefreshCw size={13} />
            Update now
          </button>
        </div>
      </div>
    </div>
  );
}

export default PWAUpdatePrompt;
