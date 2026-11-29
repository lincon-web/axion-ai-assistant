
import { useState } from "react";
import IntelligenceSettings from "./sections/IntelligenceSettings";
import type { IntelligencePreferences } from "./types";
import ConversationSettings from "./sections/ConversationSettings";
import AccountSettings from "./sections/AccountSettings";
import type { Conversation } from "../../types/conversation";
import type { AuthUser } from "../../lib/api";
import {
  ArrowLeft,
  Search,
  Palette,
  BrainCircuit,
  MessagesSquare,
  UserRound,
  X,
} from "lucide-react";

type SettingsPanelProps = {
  onClose: () => void;
  theme: "light" | "dark";
  onThemeChange: (theme: "light" | "dark") => void;
  accentHue: number;
  onAccentChange: (hue: number) => void;
  density: "comfortable" | "cozy" | "compact";
  onDensityChange: (
    density: "comfortable" | "cozy" | "compact"
  ) => void;
  cornerRadius: "sharp" | "rounded" | "soft";
onCornerRadiusChange: (
  radius: "sharp" | "rounded" | "soft"
) => void;
intelligencePreferences: IntelligencePreferences;
onIntelligencePreferencesChange: (
  preferences: IntelligencePreferences
) => void;
enterToSend: boolean;
onEnterToSendChange: (enabled: boolean) => void;
onClearHistory: () => void;
conversations: Conversation[];
  user: AuthUser | null;
  onAccountDeleted: () => void;
};

const settingsSections = [
  {
    id: "appearance",
    label: "Appearance",
    description: "Make AXION feel like your own.",
    icon: Palette,
  },
  {
    id: "intelligence",
    label: "Intelligence",
    description: "Shape how AXION thinks and responds.",
    icon: BrainCircuit,
  },
  {
    id: "conversations",
    label: "Conversations",
    description: "Control your chat experience.",
    icon: MessagesSquare,
  },
{
  id: "account",
  label: "Account & Security",
  description: "Manage your identity, security and personal data.",
  icon: UserRound,
},
];

export default function SettingsPanel({
  onClose,
  theme,
  onThemeChange,
  accentHue,
  onAccentChange,
  density,
  onDensityChange,
  cornerRadius,
onCornerRadiusChange,
intelligencePreferences,
onIntelligencePreferencesChange,
enterToSend,
onEnterToSendChange,
onClearHistory,
conversations,
  user,
  onAccountDeleted
}: SettingsPanelProps) {
  const [activeSection, setActiveSection] = useState("appearance");
  const [searchQuery, setSearchQuery] = useState("");

  const activeSettings = settingsSections.find(
    (section) => section.id === activeSection
  );

  const filteredSections = settingsSections.filter((section) =>
    `${section.label} ${section.description}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  const ActiveIcon = activeSettings?.icon ?? Palette;
  const accentPresets = [
  { name: "Violet", hue: 285, color: "#8b5cf6" },
  { name: "Blue", hue: 250, color: "#3b82f6" },
  { name: "Cyan", hue: 195, color: "#06b6d4" },
  { name: "Emerald", hue: 155, color: "#10b981" },
  { name: "Orange", hue: 45, color: "#f59e0b" },
  { name: "Rose", hue: 350, color: "#f43f5e" },
];

const radiusOptions = [
  {
    id: "sharp",
    label: "Sharp",
    description: "Clean edges",
    value: "0.4rem",
  },
  {
    id: "rounded",
    label: "Rounded",
    description: "Balanced curves",
    value: "0.75rem",
  },
  {
    id: "soft",
    label: "Soft",
    description: "Smooth corners",
    value: "1.1rem",
  },
] as const;

const previewSpacing = {
  comfortable: "16px",
  cozy: "12px",
  compact: "8px",
};

const selectedRadius =
  radiusOptions.find((option) => option.id === cornerRadius)?.value ??
  "0.75rem";

  return (
    <div className="fixed inset-0 z-[80] flex bg-background text-foreground">

      {/* Settings sidebar */}
      <aside className="flex w-[260px] shrink-0 flex-col border-r border-border bg-sidebar max-md:hidden">

        <div className="flex h-[68px] items-center justify-between border-b border-border px-5">
          <div className="flex items-center gap-2.5">
            <div className="size-8 shrink-0 overflow-hidden rounded-lg">
  <img
    src="/favicon.svg"
    alt="AXION logo"
    className="size-full object-cover"
  />
</div>

            <div>
              <p className="text-sm font-bold tracking-tight">AXION</p>
              <p className="text-[9px] tracking-[0.16em] text-muted-foreground">
                CONTROL CENTRE
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground"
            aria-label="Close settings"
          >
            <X size={17} />
          </button>
        </div>

        <div className="px-4 pb-3 pt-6">
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-xs text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft size={14} />
            Back to workspace
          </button>
        </div>

        <div className="px-4 pt-5">
          <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Preferences
          </p>
        </div>

        <nav className="space-y-1 px-3 pt-3">
          {settingsSections.map((section) => {
            const Icon = section.icon;
            const isActive = activeSection === section.id;

            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <Icon size={17} />

                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-medium">
                    {section.label}
                  </p>
                  <p className="mt-0.5 text-[10px] opacity-70">
                    {section.description}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-border p-4">
          <div className="rounded-xl bg-primary/5 p-3">
            <div className="flex items-center gap-2">
  <img
    src="/favicon.svg"
    alt="AXION logo"
    className="size-5 rounded-md object-cover"
  />
  <span className="text-xs font-semibold">AXION</span>
</div>
            <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">
              Intelligence. Beyond Boundaries.
            </p>
          </div>
        </div>
      </aside>

      {/* Main settings area */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">

        <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-border px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground md:hidden"
              aria-label="Back to workspace"
            >
              <ArrowLeft size={18} />
            </button>

            <div>
              <p className="text-sm font-semibold">Settings</p>
              <p className="text-[10px] text-muted-foreground">
                Configure your AXION experience
              </p>
            </div>
          </div>

          <div className="relative w-full max-w-[240px]">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Find a setting..."
              className="h-9 w-full rounded-lg border border-border bg-muted/40 pl-9 pr-3 text-xs outline-none transition focus:border-primary"
            />
          </div>
        </header>

        {/* Mobile settings navigation */}
<div className="border-b border-border px-5 py-3 md:hidden">
  <label
    htmlFor="mobile-settings-section"
    className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
  >
    Settings section
  </label>

  <select
    id="mobile-settings-section"
    value={activeSection}
    onChange={(event) => setActiveSection(event.target.value)}
    className="h-10 w-full rounded-xl border border-border bg-card px-3 text-xs text-foreground outline-none focus:border-primary"
  >
    {settingsSections.map((section) => (
      <option key={section.id} value={section.id}>
        {section.label}
      </option>
    ))}
  </select>
</div>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-4xl px-6 py-10 md:px-10">

            <div className="mb-9">
              <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <ActiveIcon size={21} />
              </div>

              <h1 className="text-2xl font-semibold tracking-tight">
                {activeSettings?.label ?? "Settings"}
              </h1>

              <p className="mt-2 text-sm text-muted-foreground">
                {activeSettings?.description}
              </p>
            </div>

            {searchQuery.trim() ? (
              <div className="space-y-2">
                {filteredSections.length > 0 ? (
                  filteredSections.map((section) => {
                    const Icon = section.icon;

                    return (
                      <button
                        key={section.id}
                        onClick={() => {
                          setActiveSection(section.id);
                          setSearchQuery("");
                        }}
                        className="flex w-full items-center gap-3 rounded-xl border border-border p-4 text-left transition hover:border-primary/40 hover:bg-accent"
                      >
                        <Icon size={18} className="text-primary" />
                        <div>
                          <p className="text-sm font-medium">{section.label}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {section.description}
                          </p>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    No matching settings found.
                  </p>
                )}
              </div>
   ) : activeSection === "appearance" ? (
  <div className="space-y-6">

    {/* Theme */}
    <section className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-5">
        <h2 className="text-sm font-semibold">Interface theme</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Choose how AXION looks across your workspace.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {(["light", "dark"] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => onThemeChange(mode)}
            className={`rounded-xl border p-3 text-left transition ${
              theme === mode
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/40"
            }`}
          >
            <div
              className={`mb-3 h-20 overflow-hidden rounded-lg border p-2 ${
                mode === "dark"
                  ? "border-slate-700 bg-slate-950"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex h-full gap-2">
                <div
                  className={`w-1/4 rounded ${
                    mode === "dark" ? "bg-slate-800" : "bg-slate-100"
                  }`}
                />
                <div className="flex-1 space-y-2 pt-1">
                  <div
                    className={`h-2 w-3/4 rounded ${
                      mode === "dark" ? "bg-slate-700" : "bg-slate-200"
                    }`}
                  />
                  <div
                    className={`h-2 w-1/2 rounded ${
                      mode === "dark" ? "bg-slate-800" : "bg-slate-100"
                    }`}
                  />
                  <div className="h-5 w-1/3 rounded bg-violet-500" />
                </div>
              </div>
            </div>

            <p className="text-xs font-medium capitalize">{mode}</p>
            <p className="mt-1 text-[10px] text-muted-foreground">
              {mode === "light" ? "Clean and bright" : "Easy on the eyes"}
            </p>
          </button>
        ))}
      </div>
    </section>

    <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/30 p-4">
  <div>
    <p className="text-xs font-semibold">Custom colour</p>
    <p className="mt-1 text-[10px] text-muted-foreground">
      Fine-tune your AXION accent colour.
    </p>
  </div>

  <input
    type="color"
    value={`hsl(${accentHue}, 80%, 60%)`}
    onChange={(event) => {
      const hex = event.target.value;
      const red = parseInt(hex.slice(1, 3), 16) / 255;
      const green = parseInt(hex.slice(3, 5), 16) / 255;
      const blue = parseInt(hex.slice(5, 7), 16) / 255;

      const max = Math.max(red, green, blue);
      const min = Math.min(red, green, blue);
      const delta = max - min;

      let hue = 0;

      if (delta !== 0) {
        if (max === red) {
          hue = 60 * (((green - blue) / delta) % 6);
        } else if (max === green) {
          hue = 60 * ((blue - red) / delta + 2);
        } else {
          hue = 60 * ((red - green) / delta + 4);
        }
      }

      onAccentChange(Math.round((hue + 360) % 360));
    }}
    className="h-10 w-14 cursor-pointer rounded-lg border-0 bg-transparent"
    aria-label="Choose custom accent colour"
  />
</div>

    {/* Accent colour */}
    <section className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-5">
        <h2 className="text-sm font-semibold">Accent colour</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Personalise AXION's primary interface colour.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {accentPresets.map((preset) => (
          <button
            key={preset.name}
            onClick={() => onAccentChange(preset.hue)}
            className={`flex flex-col items-center gap-2 rounded-xl border p-3 transition ${
              accentHue === preset.hue
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/40"
            }`}
          >
            <span
              className="size-7 rounded-full shadow-sm"
              style={{ backgroundColor: preset.color }}
            />

            <span className="text-[10px] font-medium">
              {preset.name}
            </span>
          </button>
        ))}
      </div> 

      <div className="mt-6 border-t border-border pt-5">
  <div className="mb-4">
    <h3 className="text-xs font-semibold">Interface density</h3>
    <p className="mt-1 text-[10px] text-muted-foreground">
      Choose how much space your workspace uses.
    </p>
  </div>

  <div className="grid grid-cols-3 gap-2">
    {(
      [
        {
          id: "comfortable",
          label: "Comfortable",
          description: "More breathing room",
        },
        {
          id: "cozy",
          label: "Cozy",
          description: "Balanced spacing",
        },
        {
          id: "compact",
          label: "Compact",
          description: "More content",
        },
      ] as const
    ).map((option) => (
      <button
        key={option.id}
        onClick={() => onDensityChange(option.id)}
        className={`rounded-xl border p-3 text-left transition ${
          density === option.id
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/40"
        }`}
      >
        <div className="mb-3 space-y-1.5">
          <div className="h-2 w-full rounded bg-muted" />
          <div className="h-2 w-3/4 rounded bg-muted" />
          <div className="h-2 w-5/6 rounded bg-muted" />
        </div>

        <p className="text-[11px] font-semibold">
          {option.label}
        </p>
        <p className="mt-1 text-[9px] text-muted-foreground">
          {option.description}
        </p>
      </button>
    ))}
  </div>
</div>

{/* Corner radius */}
<div className="mt-6 border-t border-border pt-5">
  <div className="mb-4">
    <h3 className="text-xs font-semibold">Corner radius</h3>
    <p className="mt-1 text-[10px] text-muted-foreground">
      Choose the shape of cards, buttons and interface elements.
    </p>
  </div>

  <div className="grid grid-cols-3 gap-2">
    {radiusOptions.map((option) => (
      <button
        key={option.id}
        onClick={() => onCornerRadiusChange(option.id)}
        className={`rounded-xl border p-3 text-left transition ${
          cornerRadius === option.id
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/40"
        }`}
      >
        <div
          className="mb-3 h-10 border-2 border-primary/50 bg-primary/10"
          style={{ borderRadius: option.value }}
        />

        <p className="text-[11px] font-semibold">
          {option.label}
        </p>

        <p className="mt-1 text-[9px] text-muted-foreground">
          {option.description}
        </p>
      </button>
    ))}
  </div>
</div>
    </section>
{/* Live appearance preview */}
<section className="rounded-2xl border border-border bg-card p-6">
  <div className="mb-5">
    <h2 className="text-sm font-semibold">Live preview</h2>
    <p className="mt-1 text-xs text-muted-foreground">
      See how your selected appearance settings work together.
    </p>
  </div>

  <div
    className="overflow-hidden border p-4 transition-all"
    style={{
      borderRadius: selectedRadius,
      backgroundColor: theme === "dark" ? "#111827" : "#f8fafc",
      borderColor: theme === "dark" ? "#334155" : "#e2e8f0",
    }}
  >
    <div className="mb-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
       <div
  className="size-8 shrink-0 overflow-hidden"
  style={{ borderRadius: selectedRadius }}
>
  <img
    src="/favicon.svg"
    alt="AXION logo"
    className="size-full object-cover"
  />
</div>

        <div>
          <p
            className="text-xs font-semibold"
            style={{
              color: theme === "dark" ? "#f8fafc" : "#0f172a",
            }}
          >
            AXION Assistant
          </p>
          <p
            className="text-[9px]"
            style={{
              color: theme === "dark" ? "#94a3b8" : "#64748b",
            }}
          >
            Intelligence. Beyond Boundaries.
          </p>
        </div>
      </div>

      <span
        className="rounded-full px-2 py-1 text-[9px] font-medium text-white"
        style={{
          backgroundColor: `hsl(${accentHue}, 65%, 45%)`,
        }}
      >
        Active
      </span>
    </div>

    <div
      className="mb-3 max-w-[85%] border p-3 text-[11px]"
      style={{
        borderRadius: selectedRadius,
        padding: previewSpacing[density],
        backgroundColor: theme === "dark" ? "#1e293b" : "#ffffff",
        borderColor: theme === "dark" ? "#334155" : "#e2e8f0",
        color: theme === "dark" ? "#e2e8f0" : "#334155",
      }}
    >
      Hello! How can I help you today?
    </div>

    <div className="ml-auto flex max-w-[75%] justify-end">
      <div
        className="p-3 text-[11px] text-white"
        style={{
          borderRadius: selectedRadius,
          padding: previewSpacing[density],
          backgroundColor: `hsl(${accentHue}, 65%, 48%)`,
        }}
      >
        Help me build something amazing.
      </div>
    </div>

    <div
      className="mt-4 flex items-center gap-2 border p-2"
      style={{
        borderRadius: selectedRadius,
        borderColor: theme === "dark" ? "#334155" : "#e2e8f0",
        backgroundColor: theme === "dark" ? "#1e293b" : "#ffffff",
      }}
    >
      <div
        className="h-2 flex-1 rounded-full"
        style={{
          backgroundColor: theme === "dark" ? "#475569" : "#e2e8f0",
        }}
      />
      <div
  className="size-8 shrink-0 overflow-hidden"
  style={{ borderRadius: selectedRadius }}
>
  <img
    src="/favicon.svg"
    alt="AXION logo"
    className="size-full object-cover"
  />
</div>
    </div>
  </div>

  <p className="mt-3 text-[10px] text-muted-foreground">
    {theme === "dark" ? "Dark" : "Light"} theme · {density} spacing ·{" "}
    {cornerRadius} corners
  </p>
</section>
  </div>
   ) : activeSection === "intelligence" ? (
  <IntelligenceSettings
    preferences={intelligencePreferences}
    onChange={onIntelligencePreferencesChange}
  />
) : activeSection === "conversations" ? (
  <ConversationSettings
    enterToSend={enterToSend}
    onEnterToSendChange={onEnterToSendChange}
    onClearHistory={onClearHistory}
  />
) : activeSection === "account" ? (
  <AccountSettings
    conversations={conversations}
    user={user}
    onAccountDeleted={onAccountDeleted}
  />
) : (
  <div className="rounded-2xl border border-border bg-card p-6">
  
    <p className="text-sm font-semibold">
      {activeSettings?.label}
    </p>
    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
      This section is being prepared. Its settings and controls
      will appear here.
    </p>
  </div>
)}

          </div>
        </div>
      </main>
    </div>
  );
}
