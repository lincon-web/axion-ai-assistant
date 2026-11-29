
import { useState, useEffect } from "react";
import Sidebar from "./components/sidebar/Sidebar";
import ChatWorkspace from "./components/chat/ChatWorkspace";
import type { Conversation } from "./types/conversation";
import SettingsPanel from "./features/settings/SettingsPanel";
import type { IntelligencePreferences } from "./features/settings/types";
import AuthScreen from "./components/auth/AuthScreen";

import {
  getToken,
  getCurrentUser,
  getConversations,
  getConversationHistory,
  renameConversation as renameConversationApi,
  deleteConversation as deleteConversationApi,
  clearAuth,
  type AuthUser,
} from "./lib/api";
import { Sparkles } from "lucide-react";
import useToast from "./hooks/useToast";
import Toast from "./components/feedback/Toast";

function App() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [chatSessionKey, setChatSessionKey] = useState(0);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const handleLogout = () => {
  clearAuth();

  setAuthUser(null);
  setConversations([]);
  setActiveConversationId(null);
  setIsSettingsOpen(false);
  setIsMobileSidebarOpen(false);
  setIsSidebarCollapsed(false);
  setChatSessionKey((previous) => previous + 1);

  showToast("You have been signed out.", "success");
};

const handleAccountDeleted = () => {
  clearAuth();

  setAuthUser(null);
  setConversations([]);
  setActiveConversationId(null);
  setIsSettingsOpen(false);
  setIsMobileSidebarOpen(false);
  setIsSidebarCollapsed(false);
  setChatSessionKey((previous) => previous + 1);

  showToast("Your AXION account has been deleted.", "success");
};

  const { toast, showToast } = useToast();

  // ==========================================
  // LOAD CONVERSATIONS FROM THE BACKEND
  // ==========================================

  const refreshConversations = async () => {
    if (!getToken()) return;

    try {
      setIsLoadingConversations(true);

      const savedConversations = await getConversations();

      setConversations((previous) =>
        savedConversations.map((item) => {
          const existing = previous.find(
            (conversation) => conversation.id === item.id
          );

          return {
            id: item.id,
            title: item.title,
            messages: existing?.messages ?? [],
            createdAt: existing?.createdAt ?? item.updated_at,
            updatedAt: item.updated_at,
          };
        })
      );
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Unable to load conversations.",
        "error"
      );
    } finally {
      setIsLoadingConversations(false);
    }
  };

  // ==========================================
  // RESTORE EXISTING AUTHENTICATED SESSION
  // ==========================================

 useEffect(() => {
  let cancelled = false;

  const restoreSession = async () => {
    if (!getToken()) {
      setIsCheckingAuth(false);
      return;
    }

    try {
      const user = await getCurrentUser();

      if (cancelled) return;

      setAuthUser(user);

      const savedConversations = await getConversations();

      if (cancelled) return;

      setConversations(
        savedConversations.map((item) => ({
          id: item.id,
          title: item.title,
          messages: [],
          createdAt: item.updated_at,
          updatedAt: item.updated_at,
        }))
      );
    } catch (error) {
      if (cancelled) return;

      clearAuth();
      setAuthUser(null);
      setConversations([]);

      showToast(
        error instanceof Error
          ? error.message
          : "Your session could not be restored. Please sign in again.",
        "error"
      );
    } finally {
      if (!cancelled) {
        setIsCheckingAuth(false);
      }
    }
  };

  void restoreSession();

  return () => {
    cancelled = true;
  };
}, []);

  // ==========================================
  // CREATE LOCAL CONVERSATION
  // ==========================================

  const handleCreateConversation = (_firstMessage: string) => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newConversation: Conversation = {
      id,
      title: "New conversation",
      messages: [],
      createdAt: now,
      updatedAt: now,
    };

    setConversations((previous) => [
      newConversation,
      ...previous,
    ]);

    setActiveConversationId(id);

    return id;
  };

  // ==========================================
  // UPDATE CONVERSATION MESSAGES
  // ==========================================

  const handleUpdateMessages = (
    conversationId: string,
    messages: Conversation["messages"]
  ) => {
    setConversations((previous) =>
      previous.map((item) =>
        item.id === conversationId
          ? {
              ...item,
              messages,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  // ==========================================
  // LOAD SELECTED CONVERSATION HISTORY
  // ==========================================

  const handleSelectConversation = async (id: string) => {
    setActiveConversationId(id);
    setChatSessionKey((previous) => previous + 1);

    if (!getToken()) return;

    setIsLoadingConversation(true);

    try {
      const history = await getConversationHistory(id);

      const loadedMessages = history.messages.map((item) => ({
        id: crypto.randomUUID(),
        role: item.role as "user" | "assistant",
        content: item.content,
      }));

      setConversations((previous) =>
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                messages: loadedMessages,
              }
            : item
        )
      );
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Unable to load conversation history.",
        "error"
      );
    } finally {
      setIsLoadingConversation(false);
    }
  };

  // ==========================================
  // RENAME CONVERSATION
  // ==========================================

  const handleRenameConversation = async (
    id: string,
    newTitle: string
  ) => {
    const title = newTitle.trim();

    if (!title) return;

    const previousConversations = conversations;

    // Optimistic UI update.
    setConversations((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, title } : item
      )
    );

    if (!getToken()) return;

    try {
      await renameConversationApi(id, title);
      await refreshConversations();

      showToast("Conversation renamed successfully.", "success");
    } catch (error) {
      setConversations(previousConversations);

      showToast(
        error instanceof Error
          ? error.message
          : "Unable to rename conversation.",
        "error"
      );
    }
  };

  // ==========================================
  // DELETE CONVERSATION
  // ==========================================

  const handleDeleteConversation = async (id: string) => {
    const previousConversations = conversations;

    setConversations((previous) =>
      previous.filter((item) => item.id !== id)
    );

    if (activeConversationId === id) {
      setActiveConversationId(null);
      setChatSessionKey((previous) => previous + 1);
    }

    if (!getToken()) return;

    try {
      await deleteConversationApi(id);
      showToast("Conversation deleted.", "success");
    } catch (error) {
      setConversations(previousConversations);

      showToast(
        error instanceof Error
          ? error.message
          : "Unable to delete conversation.",
        "error"
      );
    }
  };

  // ==========================================
  // CLEAR ALL CONVERSATION HISTORY
  // ==========================================

  const handleClearHistory = async () => {
    const previousConversations = conversations;

    setConversations([]);
    setActiveConversationId(null);
    setChatSessionKey((previous) => previous + 1);

    if (!getToken()) return;

    try {
      await Promise.all(
        previousConversations.map((item) =>
          deleteConversationApi(item.id)
        )
      );

      showToast("Conversation history cleared.", "success");
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Some conversations could not be deleted.",
        "error"
      );

      await refreshConversations();
    }
  };

  const activeConversation =
    conversations.find(
      (item) => item.id === activeConversationId
    ) ?? null;

  // ==========================================
  // APPEARANCE SETTINGS
  // ==========================================

  const [theme, setTheme] = useState<"light" | "dark">(() => {
    return localStorage.getItem("axion-theme") === "dark"
      ? "dark"
      : "light";
  });

  const [accentHue, setAccentHue] = useState(() => {
    const savedHue = Number(localStorage.getItem("axion-accent-hue"));

    return Number.isFinite(savedHue) && savedHue >= 0 && savedHue <= 360
      ? savedHue
      : 285;
  });

  const [density, setDensity] = useState<
    "comfortable" | "cozy" | "compact"
  >(() => {
    const saved = localStorage.getItem("axion-density");

    return saved === "comfortable" ||
      saved === "cozy" ||
      saved === "compact"
      ? saved
      : "comfortable";
  });

  const [cornerRadius, setCornerRadius] = useState<
    "sharp" | "rounded" | "soft"
  >(() => {
    const saved = localStorage.getItem("axion-corner-radius");

    return saved === "sharp" || saved === "soft"
      ? saved
      : "rounded";
  });

  // ==========================================
  // INTELLIGENCE SETTINGS
  // ==========================================

  const defaultIntelligencePreferences: IntelligencePreferences = {
    responseStyle: "balanced",
    responseTone: "friendly",
    creativity: 50,
    customInstructions: "",
  };

  const [intelligencePreferences, setIntelligencePreferences] =
    useState<IntelligencePreferences>(() => {
      const saved = localStorage.getItem("axion-intelligence-preferences");

      if (saved) {
        try {
          return {
            ...defaultIntelligencePreferences,
            ...JSON.parse(saved),
          };
        } catch {
          return defaultIntelligencePreferences;
        }
      }

      return defaultIntelligencePreferences;
    });

  useEffect(() => {
    localStorage.setItem(
      "axion-intelligence-preferences",
      JSON.stringify(intelligencePreferences)
    );
  }, [intelligencePreferences]);

  // ==========================================
  // COMPOSER SETTINGS
  // ==========================================

  const [enterToSend, setEnterToSend] = useState(() => {
    return localStorage.getItem("axion-enter-to-send") !== "false";
  });

  useEffect(() => {
    localStorage.setItem("axion-enter-to-send", String(enterToSend));
  }, [enterToSend]);

  // ==========================================
  // APPLY APPEARANCE SETTINGS
  // ==========================================

  useEffect(() => {
    const densitySettings = {
      comfortable: { scale: "1", spacing: "1rem" },
      cozy: { scale: "0.85", spacing: "0.85rem" },
      compact: { scale: "0.7", spacing: "0.7rem" },
    };

    const radiusSettings = {
      sharp: "0.4rem",
      rounded: "0.75rem",
      soft: "1.1rem",
    };

    const selectedDensity = densitySettings[density];

    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );

    document.documentElement.style.setProperty(
      "--axion-accent-hue",
      String(accentHue)
    );

    document.documentElement.style.setProperty(
      "--axion-density",
      selectedDensity.scale
    );

    document.documentElement.style.setProperty(
      "--axion-spacing",
      selectedDensity.spacing
    );

    document.documentElement.style.setProperty(
      "--axion-radius",
      radiusSettings[cornerRadius]
    );

    localStorage.setItem("axion-theme", theme);
    localStorage.setItem("axion-accent-hue", String(accentHue));
    localStorage.setItem("axion-density", density);
    localStorage.setItem("axion-corner-radius", cornerRadius);
  }, [theme, accentHue, density, cornerRadius]);

  // ==========================================
  // RENDER
  // ==========================================
return isCheckingAuth ? (
  <div className="flex min-h-dvh items-center justify-center bg-background">
    <div className="flex flex-col items-center gap-4">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
        <Sparkles size={24} />
      </div>

      <div className="size-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />

      <p className="text-xs text-muted-foreground">
        Preparing your AXION workspace...
      </p>
    </div>
  </div>
) : !authUser ? (
  <AuthScreen
    onAuthenticated={(user) => {
      setAuthUser(user);
      setConversations([]);
      setActiveConversationId(null);
      setChatSessionKey((previous) => previous + 1);
      void refreshConversations();
    }}
  />
) : (
  <div className="relative flex h-dvh w-full overflow-hidden bg-background">

      {isMobileSidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] md:hidden"
        />
      )}

      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onLogout={handleLogout}
        isMobileOpen={isMobileSidebarOpen}
        onToggleCollapse={() =>
          setIsSidebarCollapsed((previous) => !previous)
        }
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onNewChat={() => {
          setActiveConversationId(null);
          setChatSessionKey((previous) => previous + 1);
        }}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onRenameConversation={handleRenameConversation}
        onDeleteConversation={handleDeleteConversation}
        user={authUser}
        isLoadingConversations={isLoadingConversations}
      />

<ChatWorkspace
  key={activeConversationId ?? chatSessionKey}
  onOpenSidebar={() => setIsMobileSidebarOpen(true)}
  isSidebarCollapsed={isSidebarCollapsed}
  onToggleDesktopSidebar={() =>
    setIsSidebarCollapsed((previous) => !previous)
  }
  density={density}
  enterToSend={enterToSend}
  intelligencePreferences={intelligencePreferences}
  conversation={activeConversation}
  onCreateConversation={handleCreateConversation}
  onUpdateMessages={handleUpdateMessages}
  onConversationSaved={refreshConversations}
  isLoadingConversation={isLoadingConversation}
/>
      {isSettingsOpen && (
        <SettingsPanel
          onClose={() => setIsSettingsOpen(false)}
          theme={theme}
          onThemeChange={setTheme}
          accentHue={accentHue}
          onAccentChange={setAccentHue}
          density={density}
          onDensityChange={setDensity}
          cornerRadius={cornerRadius}
          onCornerRadiusChange={setCornerRadius}
          intelligencePreferences={intelligencePreferences}
          onIntelligencePreferencesChange={setIntelligencePreferences}
          enterToSend={enterToSend}
          onEnterToSendChange={setEnterToSend}
          onClearHistory={handleClearHistory}
          conversations={conversations}
          user={authUser}
onAccountDeleted={handleAccountDeleted}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
        />
      )}
    </div>
  );
}

export default App;
