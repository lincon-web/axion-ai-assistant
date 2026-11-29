import { useRef, useState } from "react";
import { streamChat } from "../../lib/api";
import type { IntelligencePreferences } from "../../features/settings/types";
import MessageBubble from "./MessageBubble";
import useToast from "../../hooks/useToast";
import Toast from "../feedback/Toast";
import TypingIndicator from "./TypingIndicator";
import type { Conversation, Message } from "../../types/conversation";
import {
  ArrowUp,
  Paperclip,
  Mic,
  Globe,
  Code2,
  Menu,
  Lightbulb,
  BookOpen,
  SlidersHorizontal,
  Pencil
} from "lucide-react";

const suggestions = [
  {
    icon: Code2,
    title: "Build & develop",
    description: "Write code, solve problems and create software.",
    prompt: "Help me build something.",
  },
  {
    icon: Lightbulb,
    title: "Research & explore",
    description: "Investigate ideas and discover new perspectives.",
    prompt: "Help me research an idea.",
  },
  {
    icon: BookOpen,
    title: "Learn & understand",
    description: "Break down complex topics and concepts.",
    prompt: "Help me understand a complex topic.",
  },
];

type ChatWorkspaceProps = {
  onOpenSidebar: () => void;
  onToggleDesktopSidebar: () => void;
  isSidebarCollapsed: boolean;
  density: "comfortable" | "cozy" | "compact";
  enterToSend: boolean;

  conversation: Conversation | null;

  onCreateConversation: (firstMessage: string) => string;

  onUpdateMessages: (
    conversationId: string,
    messages: Message[]
  ) => void;
  onConversationSaved: () => void | Promise<void>;
isLoadingConversation: boolean;
intelligencePreferences: IntelligencePreferences;
};

export default function ChatWorkspace({
  onOpenSidebar,
  onToggleDesktopSidebar,
  isSidebarCollapsed,
  density,
  enterToSend,
  intelligencePreferences,
  conversation,
  onCreateConversation,
  onUpdateMessages,
  onConversationSaved,
isLoadingConversation,
}: ChatWorkspaceProps) {

    const [message, setMessage] = useState("");
    const messages = conversation?.messages ?? [];
    const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
    const { toast, showToast } = useToast();
    const [isGenerating, setIsGenerating] = useState(false);
    const generationControllerRef = useRef<AbortController | null>(null);



const handleEdit = (id: string, content: string) => {
  setEditingMessageId(id);
  setMessage(content);

  requestAnimationFrame(() => {
    document
      .querySelector<HTMLTextAreaElement>("#axion-message-input")
      ?.focus();
  });
};


const runAssistantResponse = async (
  conversationId: string,
  prompt: string,
  startingMessages: Message[],
  controller: AbortController
) => {
  const assistantId = crypto.randomUUID();

  let responseContent = "";

  let updatedMessages: Message[] = [
    ...startingMessages,
    {
      id: assistantId,
      role: "assistant",
      content: "",
    },
  ];

  onUpdateMessages(conversationId, updatedMessages);

  try {
    await streamChat({
  message: prompt,
  sessionId: conversationId,
  signal: controller.signal,
  intelligencePreferences,

  onChunk: (chunk) => {
    responseContent += chunk;

    updatedMessages = updatedMessages.map((item) =>
      item.id === assistantId
        ? { ...item, content: responseContent }
        : item
    );

    onUpdateMessages(conversationId, updatedMessages);
  },
});
void onConversationSaved();
  } catch (error) {
    // Remove incomplete responses after errors or cancellation.
    updatedMessages = updatedMessages.filter(
      (item) => item.id !== assistantId
    );

    onUpdateMessages(conversationId, updatedMessages);

    if (!controller.signal.aborted) {
      showToast(
        error instanceof Error
          ? error.message
          : "AXION could not complete your response.",
        "error"
      );
    }

  } finally {
    if (generationControllerRef.current === controller) {
      generationControllerRef.current = null;
      setIsGenerating(false);
    }
  }
};

const handleSend = () => {
  const trimmedMessage = message.trim();

  if (!trimmedMessage || isGenerating) return;

  const conversationId =
    conversation?.id ?? onCreateConversation(trimmedMessage);

  const currentMessages = conversation?.messages ?? [];

  const userMessage: Message = {
    id: crypto.randomUUID(),
    role: "user",
    content: trimmedMessage,
  };

  // Keep the existing history.
  // Edited messages are resent as a new turn because
  // the backend does not yet support editing saved messages.
  const updatedMessages = [
    ...currentMessages,
    userMessage,
  ];

  onUpdateMessages(conversationId, updatedMessages);

  setMessage("");
  setEditingMessageId(null);
  setIsGenerating(true);

  const controller = new AbortController();
  generationControllerRef.current = controller;

  void runAssistantResponse(
    conversationId,
    trimmedMessage,
    updatedMessages,
    controller
  );
};


const handleCancelEdit = () => {
  setEditingMessageId(null);
  setMessage("");
};


const handleStopGeneration = () => {
  generationControllerRef.current?.abort();

  showToast("Response generation stopped", "info");
};


const handleRetry = (assistantMessageId: string) => {
  if (!conversation || isGenerating) return;

  const assistantIndex = messages.findIndex(
    (item) => item.id === assistantMessageId
  );

  if (assistantIndex <= 0) return;

  const previousUserMessage = [...messages.slice(0, assistantIndex)]
    .reverse()
    .find((item) => item.role === "user");

  if (!previousUserMessage) return;

  const retryUserMessage: Message = {
    id: crypto.randomUUID(),
    role: "user",
    content: previousUserMessage.content,
  };

  const updatedMessages = [
    ...messages,
    retryUserMessage,
  ];

  onUpdateMessages(conversation.id, updatedMessages);

  setIsGenerating(true);

  const controller = new AbortController();
  generationControllerRef.current = controller;

  void runAssistantResponse(
    conversation.id,
    previousUserMessage.content,
    updatedMessages,
    controller
  );
};


return (
    <main className="relative flex h-dvh min-w-0 flex-1 flex-col overflow-hidden bg-background">

      {/* Header */}
      <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-border/70 px-6">

        <div className="flex items-center gap-3">

{/* Sidebar controls */}
<button
  type="button"
  onClick={onOpenSidebar}
  aria-label="Open sidebar"
  title="Open sidebar"
  className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground md:hidden"
>
  <Menu size={19} />
</button>

{isSidebarCollapsed && (
  <button
    type="button"
    onClick={onToggleDesktopSidebar}
    aria-label="Expand sidebar"
    title="Expand sidebar"
    className="hidden rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground md:flex"
  >
    <Menu size={19} />
  </button>
)}

<div className="min-w-0">
  <h2 className="max-w-[220px] truncate text-[13px] font-semibold tracking-tight">
    {conversation?.title || "Personal workspace"}
  </h2>
  <p className="mt-0.5 text-[11px] text-muted-foreground">
    {conversation ? "Conversation" : "Your intelligent workspace"}
  </p>
</div>


</div>

        <div className="flex items-center gap-2">

        <button
  type="button"
  onClick={() =>
    window.open(
      "https://www.google.com",
      "_blank",
      "noopener,noreferrer"
    )
  }
  className="flex h-8 items-center gap-2 rounded-lg border border-border px-3 text-[11px] font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground"
>
  <Globe size={14} />
  Search web
</button>

        </div>
      </header>

    {/* Conversation area */}
<section className="flex min-h-0 flex-1 flex-col overflow-y-auto">

  <div className="mx-auto flex w-full max-w-[760px] flex-1 flex-col justify-center px-6 py-6 [@media(max-height:600px)]:justify-start [@media(max-height:600px)]:py-3">

    {isLoadingConversation ? (
  <div className="flex flex-1 items-center justify-center gap-3 text-sm text-muted-foreground">
    <div className="size-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
    Loading conversation...
  </div>
) : messages.length === 0 ? (
      <>
        {/* Welcome */}
        <div className="mb-7 [@media(max-height:600px)]:mb-3">

         <div className="mb-5 size-10 overflow-hidden rounded-xl shadow-sm">
  <img
    src="/favicon.svg"
    alt="AXION logo"
    className="size-full object-cover"
  />
</div>

          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-primary">
            AXION
          </p>

          <h1 className="text-[30px] font-semibold tracking-[-0.04em] text-foreground sm:text-[36px]">
            What would you like to work on?
          </h1>

          <p className="mt-3 max-w-xl text-[13px] leading-6 text-muted-foreground">
            Ask questions, explore ideas, solve problems or create something new.
            Let's get started.
          </p>

        </div>

        {/* Suggestions */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

          {suggestions.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                className="group flex min-h-[116px] flex-col rounded-xl border border-border/80 bg-card p-3.5 text-left transition duration-200 hover:border-primary/40 hover:bg-accent/40 hover:shadow-sm [@media(max-height:600px)]:min-h-[96px]"
              >
                <div className="mb-5 flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground transition group-hover:bg-primary/10 group-hover:text-primary">
                  <Icon size={16} />
                </div>

                <h3 className="text-[12px] font-semibold text-foreground">
                  {item.title}
                </h3>

                <p className="mt-1.5 text-[11px] leading-[1.6] text-muted-foreground">
                  {item.description}
                </p>
              </button>
            );
          })}

        </div>
      </>
      ) : (
      <>

        {/* Messages */}
        <div className="flex flex-col gap-6 py-6">
          {messages.map((item) => (
            <MessageBubble
              key={item.id}
              role={item.role}
              density={density}
              content={item.content}
              onNotify={showToast}
              onEdit={
                item.role === "user"
                  ? () => handleEdit(item.id, item.content)
                  : undefined
              }
              onRetry={
                item.role === "assistant"
                  ? () => handleRetry(item.id)
                  : undefined
              }
            />
          ))}

          {isGenerating &&
  messages[messages.length - 1]?.role === "user" && (
    <TypingIndicator />
  )}
        </div>
      </>
    )}

      </div>
</section>

      {/* Composer */}
      <div className="shrink-0 px-5 pb-5 pt-2">

        <div className="mx-auto w-full max-w-[760px]">

          <div className="rounded-2xl border border-border bg-card shadow-[0_2px_12px_rgba(0,0,0,0.035)] transition focus-within:border-primary/40 focus-within:shadow-md">
{editingMessageId && (
  <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5">
    <div className="flex items-center gap-2 text-[11px] font-medium text-primary">
      <Pencil size={13} />
      Editing message
    </div>

    <button
      onClick={handleCancelEdit}
      className="rounded-md px-2 py-1 text-[11px] text-muted-foreground transition hover:bg-accent hover:text-foreground"
    >
      Cancel
    </button>
  </div>
)}

<textarea
  id="axion-message-input"
  rows={2}
  value={message}
  onChange={(event) => setMessage(event.target.value)}
 onKeyDown={(event) => {
  if (event.nativeEvent.isComposing) return;

  if (
    enterToSend &&
    event.key === "Enter" &&
    !event.shiftKey &&
    !event.altKey
  ) {
    event.preventDefault();
    handleSend();
  }

  if (
    !enterToSend &&
    event.key === "Enter" &&
    (event.ctrlKey || event.metaKey)
  ) {
    event.preventDefault();
    handleSend();
  }
}}
  placeholder="Message AXION..."
  className="max-h-48 min-h-[76px] w-full resize-none bg-transparent px-4 py-4 text-[13px] leading-6 text-foreground outline-none placeholder:text-muted-foreground"
/>

            <div className="flex items-center justify-between px-3 pb-3">

              <div className="flex items-center gap-1">

                <button
                  aria-label="Attach file"
                  className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground"
                >
                  <Paperclip size={16} />
                </button>

                <button
                  aria-label="Tools"
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] text-muted-foreground transition hover:bg-accent hover:text-foreground"
                >
                  <SlidersHorizontal size={14} />
                  Tools
                </button>

              </div>

              <div className="flex items-center gap-2">

                <button
                  aria-label="Voice input"
                  className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground"
                >
                  <Mic size={16} />
                </button>

{isGenerating ? (
  <button
    onClick={handleStopGeneration}
    title="Stop generating"
    aria-label="Stop generating"
    className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive text-white transition hover:bg-destructive/90"
  >
    <div className="h-3.5 w-3.5 rounded-sm bg-white" />
  </button>
) : (
  <button
    onClick={handleSend}
    disabled={!message.trim()}
    title="Send message"
    aria-label="Send message"
    className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
  >
    <ArrowUp size={18} />
  </button>
)}

              </div>
            </div>
          </div>

          <p className="mt-2.5 text-center text-[10px] text-muted-foreground">
            AXION may occasionally make mistakes. Verify important information.
          </p>

        </div>
      </div>
{toast && (
  <Toast
    message={toast.message}
    type={toast.type}
  />
)}
    </main>
  );
}

