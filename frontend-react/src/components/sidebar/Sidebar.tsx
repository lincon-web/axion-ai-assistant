import { useEffect, useState } from "react";
import {
  Plus,
  MessageSquare,
  Search,
  FolderOpen,
  Compass,
  Settings,
  PanelLeftClose,
  MoreHorizontal,
  Pencil,
  Trash2,
  LogOut,
} from "lucide-react";

import type { Conversation } from "../../types/conversation";
import type { AuthUser } from "../../lib/api";

type SidebarProps = {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onNewChat: () => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onDeleteConversation: (id: string) => void;
  onOpenSettings: () => void;
  user: AuthUser | null;
isLoadingConversations: boolean;
onLogout: () => void;
};

const navigation = [
  { label: "Explore", icon: Compass },
  { label: "Projects", icon: FolderOpen },
];

export default function Sidebar({
  isCollapsed,
  isMobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onNewChat,
  conversations,
  activeConversationId,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation,
  onOpenSettings,
  user,
  onLogout,
isLoadingConversations,
}: SidebarProps) {
  const [activeItem, setActiveItem] = useState("Chat");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renameTitle, setRenameTitle] = useState("");

  const sortedConversations = [...conversations].sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() -
      new Date(a.updatedAt).getTime()
  );

  const filteredConversations = sortedConversations.filter(
    (conversation) =>
      conversation.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase().trim())
  );

  const selectItem = (item: string) => {
    setActiveItem(item);
    onCloseMobile();
  };

  const selectConversation = (id: string) => {
    onSelectConversation(id);
    setActiveItem("Chat");
    onCloseMobile();
  };

  const [editingConversation, setEditingConversation] =
  useState<Conversation | null>(null);

const [deletingConversation, setDeletingConversation] =
  useState<Conversation | null>(null);

  useEffect(() => {
  const handleEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      setOpenMenuId(null);
    }
  };

  window.addEventListener("keydown", handleEscape);

  return () => {
    window.removeEventListener("keydown", handleEscape);
  };
}, []);

useEffect(() => {
  const handleOutsideClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement;

    if (!target.closest("[data-conversation-menu]")) {
      setOpenMenuId(null);
    }
  };

  document.addEventListener("mousedown", handleOutsideClick);

  return () => {
    document.removeEventListener("mousedown", handleOutsideClick);
  };
}, []);

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex h-dvh flex-col border-r border-border/70 bg-sidebar text-sidebar-foreground transition-all duration-300 ease-in-out md:relative md:z-auto ${
        isMobileOpen
          ? "translate-x-0"
          : "-translate-x-full md:translate-x-0"
      } ${
        isCollapsed
          ? "w-[280px] md:w-[68px]"
          : "w-[280px] md:w-[260px]"
      }`}
    >
      
{/* Brand */}
<div
  className={`flex h-[68px] shrink-0 items-center px-4 ${
    isCollapsed
      ? "justify-between md:justify-center"
      : "justify-between"
  }`}
>
  <div className="flex min-w-0 items-center gap-3">
    <img
      src="/favicon.svg"
      alt="AXION"
      className="size-9 shrink-0 rounded-lg object-cover"
    />

    <div className={isCollapsed ? "md:hidden" : ""}>
      <h1 className="text-[15px] font-bold tracking-[0.08em]">
        AXION
      </h1>

      <p className="text-[9px] font-medium tracking-[0.12em] text-muted-foreground">
        INTELLIGENCE. BEYOND BOUNDARIES.
      </p>
    </div>
  </div>

  <button
    type="button"
    onClick={onToggleCollapse}
    aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
    title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
    className={`rounded-md p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground ${
      isCollapsed ? "md:hidden" : ""
    }`}
  >
    <PanelLeftClose size={16} />
  </button>
</div>


      {/* New conversation */}
      <div className="px-3 pb-4">
        <button
          type="button"
          onClick={() => {
            setActiveItem("Chat");
            onNewChat();
            onCloseMobile();
          }}
          title="New conversation"
          className={`flex h-10 w-full items-center gap-2.5 rounded-lg bg-primary px-3 text-[13px] font-medium text-primary-foreground shadow-sm transition hover:opacity-90 ${
            isCollapsed ? "md:justify-center md:px-0" : ""
          }`}
        >
          <Plus size={16} className="shrink-0" />

          <span className={isCollapsed ? "md:hidden" : ""}>
            New conversation
          </span>

          <span
            className={`ml-auto text-[10px] opacity-70 ${
              isCollapsed ? "md:hidden" : ""
            }`}
          >
            N
          </span>
        </button>
      </div>

      {/* Main navigation */}
      <div className="space-y-1 px-2.5">
        <p
          className={`px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground ${
            isCollapsed ? "md:hidden" : ""
          }`}
        >
          Workspace
        </p>

        <button
          type="button"
          onClick={() => selectItem("Chat")}
          title="Chat"
          className={`flex h-9 w-full items-center gap-3 rounded-lg px-2.5 text-[13px] transition ${
            activeItem === "Chat"
              ? "bg-accent font-medium text-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-foreground"
          } ${isCollapsed ? "md:justify-center md:px-0" : ""}`}
        >
          <MessageSquare size={16} className="shrink-0" />
          <span className={isCollapsed ? "md:hidden" : ""}>
            Chat
          </span>
        </button>

        {navigation.map((item) => {
  const Icon = item.icon;

  return (
    <div
      key={item.label}
      title={`${item.label} — Coming soon`}
      className={`flex h-9 w-full cursor-not-allowed items-center gap-3 rounded-lg px-2.5 text-[13px] text-muted-foreground/60 ${
        isCollapsed ? "md:justify-center md:px-0" : ""
      }`}
      aria-disabled="true"
    >
      <Icon size={16} className="shrink-0" />

      <span className={isCollapsed ? "md:hidden" : ""}>
        {item.label}
      </span>

      <span
        className={`ml-auto rounded-md border border-border/70 px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground ${
          isCollapsed ? "md:hidden" : ""
        }`}
      >
        Soon
      </span>
    </div>
  );
})}
      </div>

      {/* Search */}
      <div className="px-3 pt-5">
        <button
          type="button"
          onClick={() => setIsSearchOpen(true)}
          title="Search conversations"
          className={`flex h-9 w-full items-center gap-2.5 rounded-lg border border-border/80 bg-background/60 px-2.5 text-[12px] text-muted-foreground transition hover:bg-accent ${
            isCollapsed ? "md:justify-center md:px-0" : ""
          }`}
        >
          <Search size={15} className="shrink-0" />

          <span className={isCollapsed ? "md:hidden" : ""}>
            Search conversations
          </span>

          <span
            className={`ml-auto text-[10px] ${
              isCollapsed ? "md:hidden" : ""
            }`}
          >
            Ctrl K
          </span>
        </button>
      </div>

     
{/* Recent conversations */}
<div className="mt-6 min-h-0 flex-1 overflow-y-auto px-2.5">
  <div className="mb-2 flex items-center justify-between px-2">
    <p
      className={`text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground ${
        isCollapsed ? "md:hidden" : ""
      }`}
    >
      Recent
    </p>
  </div>

  <div className="space-y-0.5">
    {isLoadingConversations ? (
  <p className="px-2.5 py-3 text-[11px] text-muted-foreground">
    Loading conversations...
  </p>
) : sortedConversations.length === 0 ? (
  <p className="px-2.5 py-3 text-[11px] text-muted-foreground">
    {user
      ? "Your conversations will appear here."
      : "Sign in to access your saved conversations."}
  </p>
) : (
      sortedConversations.map((conversation) => (
        <div
          key={conversation.id}
          data-conversation-menu
          className={`group relative flex items-center rounded-lg transition ${
            activeConversationId === conversation.id
              ? "bg-accent text-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-foreground"
          }`}
        >
          <button
            type="button"
            title={conversation.title}
            onClick={() => selectConversation(conversation.id)}
            className={`flex min-w-0 flex-1 items-center gap-2.5 truncate rounded-lg px-2.5 py-2 text-left text-[12px] ${
              isCollapsed ? "md:justify-center md:px-0" : ""
            }`}
          >
            <MessageSquare
              size={14}
              className="hidden shrink-0 md:block"
            />

            <span className={isCollapsed ? "md:hidden" : "truncate"}>
              {conversation.title}
            </span>
          </button>

          {!isCollapsed && (
            <button
              type="button"
              aria-label={`Options for ${conversation.title}`}
              title="Conversation options"
              onClick={(event) => {
                event.stopPropagation();
                setOpenMenuId(
                  openMenuId === conversation.id
                    ? null
                    : conversation.id
                );
              }}
              className={`mr-1 rounded-md p-1.5 transition hover:bg-background ${
                openMenuId === conversation.id
                  ? "bg-background opacity-100"
                  : "opacity-0 group-hover:opacity-100 focus:opacity-100"
              }`}
            >
              <MoreHorizontal size={15} />
            </button>
          )}

          {openMenuId === conversation.id && (
            <div className="absolute right-2 top-full z-30 mt-1 w-40 overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  setEditingConversation(conversation);
                  setRenameTitle(conversation.title);
                  setOpenMenuId(null);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-foreground transition hover:bg-accent"
              >
                <Pencil size={14} />
                Rename
              </button>

              <button
                type="button"
                onClick={() => {
                  setDeletingConversation(conversation);
                  setOpenMenuId(null);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-destructive transition hover:bg-destructive/10"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          )}
        </div>
      ))
    )}
  </div>
</div>

      {/* Bottom section */}
      <div className="shrink-0 border-t border-border/70 p-2.5">
        <button
  type="button"
  onClick={() => {
    setActiveItem("Settings");
    onOpenSettings();
    onCloseMobile();
  }}
  title="Settings"
  className={`mb-1 flex h-9 w-full items-center gap-3 rounded-lg px-2.5 text-[13px] transition ${
    activeItem === "Settings"
      ? "bg-accent text-foreground"
      : "text-muted-foreground hover:bg-accent hover:text-foreground"
  } ${isCollapsed ? "md:justify-center md:px-0" : ""}`}
>
  <Settings size={16} className="shrink-0" />
  <span className={isCollapsed ? "md:hidden" : ""}>
    Settings
  </span>
</button>

        <div
  className={`flex w-full items-center gap-2.5 rounded-lg p-2 ${
    isCollapsed ? "md:justify-center md:px-0" : ""
  }`}
>
  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
    {user
      ? user.name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0]?.toUpperCase())
          .join("")
      : "AX"}
  </div>

  <div
    className={`min-w-0 flex-1 ${
      isCollapsed ? "md:hidden" : ""
    }`}
  >
    <p className="truncate text-[12px] font-semibold">
      {user?.name ?? "Guest workspace"}
    </p>

    <p className="truncate text-[10px] text-muted-foreground">
      {user?.email ?? "Not signed in"}
    </p>
  </div>
</div>

{user && (
  <button
    type="button"
    onClick={onLogout}
    title="Sign out"
    className={`mt-1 flex h-9 w-full items-center gap-3 rounded-lg px-2.5 text-[13px] text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive ${
      isCollapsed ? "md:justify-center md:px-0" : ""
    }`}
  >
    <LogOut size={16} className="shrink-0" />

    <span className={isCollapsed ? "md:hidden" : ""}>
      Sign out
    </span>
  </button>
)}
      </div>

      {/* Conversation Search Dialog */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 px-4 pt-[15vh] backdrop-blur-[3px]"
          onClick={() => setIsSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-4">
              <Search
                size={18}
                className="text-muted-foreground"
              />

              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
                placeholder="Search your conversations..."
                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />

              <button
                type="button"
                onClick={() => {
                  setIsSearchOpen(false);
                  setSearchQuery("");
                }}
                className="rounded-md px-2 py-1 text-xs text-muted-foreground transition hover:bg-accent"
              >
                ESC
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {searchQuery.trim() === "" ? (
                <p className="px-3 py-8 text-center text-xs text-muted-foreground">
                  Start typing to search your conversations.
                </p>
              ) : filteredConversations.length > 0 ? (
                filteredConversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => {
                      selectConversation(conversation.id);
                      setIsSearchOpen(false);
                      setSearchQuery("");
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground"
                  >
                    <MessageSquare size={16} className="shrink-0" />
                    <span className="truncate">
                      {conversation.title}
                    </span>
                  </button>
                ))
              ) : (
                <p className="px-3 py-8 text-center text-xs text-muted-foreground">
                  No conversations found.
                </p>
              )}
            </div>
          </div>
        </div>
      )}


{/* Rename Conversation Dialog */}
{editingConversation && (
  <div
    className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 px-4 backdrop-blur-[3px]"
    onClick={() => {
      setEditingConversation(null);
      setRenameTitle("");
    }}
  >
    <div
      className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="mb-5">
        <h2 className="text-base font-semibold text-foreground">
          Rename conversation
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Choose a new name for this conversation.
        </p>
      </div>

      <input
        autoFocus
        type="text"
        value={renameTitle}
        onChange={(event) => setRenameTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            const title = renameTitle.trim();

            if (!title) return;

            onRenameConversation(editingConversation.id, title);
            setEditingConversation(null);
            setRenameTitle("");
          }

          if (event.key === "Escape") {
            setEditingConversation(null);
            setRenameTitle("");
          }
        }}
        maxLength={100}
        placeholder="Conversation title"
        className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
      />

      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setEditingConversation(null);
            setRenameTitle("");
          }}
          className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={!renameTitle.trim()}
          onClick={() => {
            const title = renameTitle.trim();

            if (!title) return;

            onRenameConversation(editingConversation.id, title);
            setEditingConversation(null);
            setRenameTitle("");
          }}
          className="rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Save changes
        </button>
      </div>
    </div>
  </div>
)}

{/* Delete Conversation Dialog */}
{deletingConversation && (
  <div
    className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 px-4 backdrop-blur-[3px]"
    onClick={() => setDeletingConversation(null)}
  >
    <div
      className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
          <Trash2 size={19} />
        </div>

        <div>
          <h2 className="text-base font-semibold text-foreground">
            Delete conversation?
          </h2>

          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Are you sure you want to delete{" "}
            <span className="font-medium text-foreground">
              "{deletingConversation.title}"
            </span>
            ? This action cannot be undone.
          </p>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setDeletingConversation(null)}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => {
            onDeleteConversation(deletingConversation.id);
            setDeletingConversation(null);
          }}
          className="rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-white transition hover:bg-destructive/90"
        >
          Delete conversation
        </button>
      </div>
    </div>
  </div>
)}

    </aside>
  );
}
