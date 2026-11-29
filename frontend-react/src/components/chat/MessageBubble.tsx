import { useState, type ReactElement } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import {
  Copy,
  Pencil,
  ThumbsUp,
  ThumbsDown,
  Share2,
  RefreshCw,
} from "lucide-react";

type MessageBubbleProps = {
  role: "user" | "assistant";
  content: string;
  density: "comfortable" | "cozy" | "compact";
  onEdit?: () => void;
  onRetry?: () => void;
  onNotify: (message: string, type?: "success" | "error" | "info") => void;
};

export default function MessageBubble({
  role,
  content,
  density,
  onEdit,
  onRetry,
  onNotify,
}: MessageBubbleProps) {
  const isUser = role === "user";
  const [feedback, setFeedback] = useState<"like" | "dislike" | null>(null);

  const densityStyles = {
  comfortable: {
    padding: "16px",
    vertical: "16px",
    textSize: "13px",
    lineHeight: "1.8",
    actionSpacing: "8px",
  },
  cozy: {
    padding: "14px",
    vertical: "12px",
    textSize: "13px",
    lineHeight: "1.7",
    actionSpacing: "6px",
  },
  compact: {
    padding: "10px",
    vertical: "8px",
    textSize: "12px",
    lineHeight: "1.55",
    actionSpacing: "4px",
  },
};

const currentDensity = densityStyles[density];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      onNotify("Message copied to clipboard", "success");
    } catch (error) {
      console.error("Failed to copy message:", error);
      onNotify("Unable to copy message", "error");
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: "AXION response",
          text: content,
        });

        onNotify("Response shared successfully", "success");
      } else {
        await navigator.clipboard.writeText(content);
        onNotify("Response copied for sharing", "success");
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        console.error("Failed to share response:", error);
        onNotify("Unable to share response", "error");
      }
    }
  };

  return (
    <div
      className={`group flex ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      <div className="max-w-[85%] min-w-0">

        {/* Message content */}
        <div
  className={`rounded-2xl ${
    isUser
      ? "whitespace-pre-wrap rounded-br-md bg-primary text-primary-foreground"
      : "rounded-bl-md border border-border bg-card text-foreground"
  }`}
  style={{
    paddingLeft: currentDensity.padding,
    paddingRight: currentDensity.padding,
    paddingTop: currentDensity.vertical,
    paddingBottom: currentDensity.vertical,
    fontSize: currentDensity.textSize,
    lineHeight: currentDensity.lineHeight,
  }}
>
          {isUser ? (
            content
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className="mb-3 mt-5 text-xl font-bold first:mt-0">
                    {children}
                  </h1>
                ),

                h2: ({ children }) => (
                  <h2 className="mb-2 mt-5 text-lg font-semibold first:mt-0">
                    {children}
                  </h2>
                ),

                h3: ({ children }) => (
                  <h3 className="mb-2 mt-4 text-base font-semibold">
                    {children}
                  </h3>
                ),

                p: ({ children }) => (
                  <p className="mb-3 last:mb-0">{children}</p>
                ),

                strong: ({ children }) => (
                  <strong className="font-semibold text-foreground">
                    {children}
                  </strong>
                ),

                ul: ({ children }) => (
                  <ul className="mb-3 ml-5 list-disc space-y-1">
                    {children}
                  </ul>
                ),

                ol: ({ children }) => (
                  <ol className="mb-3 ml-5 list-decimal space-y-1">
                    {children}
                  </ol>
                ),

                li: ({ children }) => (
                  <li className="pl-1">{children}</li>
                ),

                blockquote: ({ children }) => (
                  <blockquote className="my-3 border-l-2 border-primary pl-4 text-muted-foreground">
                    {children}
                  </blockquote>
                ),

                a: ({ children, href }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline underline-offset-4 hover:opacity-80"
                  >
                    {children}
                  </a>
                ),

               
code({ children, className, ...props }) {
  const match = /language-(\w+)/.exec(className || "");
  const language = match?.[1];

  if (!language) {
    return (
      <code
        className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[12px] text-primary"
        {...props}
      >
        {children}
      </code>
    );
  }

  return (
    <SyntaxHighlighter
      language={language}
      style={oneDark}
      PreTag="div"
      customStyle={{
        margin: 0,
        padding: "16px",
        background: "transparent",
        fontSize: "12px",
        lineHeight: "1.7",
      }}
      codeTagProps={{
        style: {
          fontFamily: "Geist Mono, monospace",
        },
      }}
    >
      {String(children).replace(/\n$/, "")}
    </SyntaxHighlighter>
  );
},


pre({ children }) {
  const codeElement = children as ReactElement<{
    language?: string;
    children?: string;
  }>;

  const language = codeElement.props.language || "code";
  const code = String(codeElement.props.children ?? "");

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      onNotify("Code copied to clipboard", "success");
    } catch (error) {
      console.error("Failed to copy code:", error);
      onNotify("Unable to copy code", "error");
    }
  };

  return (
    <div className="my-4 max-w-full overflow-hidden rounded-xl border border-border bg-[#282c34]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <span className="text-[10px] font-medium uppercase tracking-wider text-white/60">
          {language}
        </span>

        <button
          type="button"
          onClick={handleCopyCode}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] text-white/60 transition hover:bg-white/10 hover:text-white"
          title="Copy code"
          aria-label="Copy code"
        >
          <Copy size={12} />
          Copy
        </button>
      </div>

      <div className="overflow-x-auto">
        {children}
      </div>
    </div>
  );
},


                table: ({ children }) => (
                  <div className="my-4 w-full overflow-x-auto rounded-lg border border-border">
                    <table className="w-full border-collapse text-left text-[12px]">
                      {children}
                    </table>
                  </div>
                ),

                thead: ({ children }) => (
                  <thead className="bg-muted">{children}</thead>
                ),

                th: ({ children }) => (
                  <th className="border-b border-border px-3 py-2 font-semibold">
                    {children}
                  </th>
                ),

                td: ({ children }) => (
                  <td className="border-b border-border px-3 py-2">
                    {children}
                  </td>
                ),

                hr: () => <hr className="my-4 border-border" />,
              }}
            >
              {content}
            </ReactMarkdown>
          )}
        </div>

        {/* Message actions */}
        <div
          className={`mt-2 flex items-center gap-1 transition-opacity duration-200 ${
            isUser
              ? "justify-end opacity-0 group-hover:opacity-100"
              : "justify-start opacity-100"
          }`}
        >
          {isUser ? (
            <>
              <button
                type="button"
                onClick={handleCopy}
                title="Copy message"
                aria-label="Copy message"
                className="rounded-md p-1.5 text-muted-foreground transition hover:bg-accent hover:text-foreground"
              >
                <Copy size={14} />
              </button>

              <button
                type="button"
                onClick={onEdit}
                title="Edit message"
                aria-label="Edit message"
                className="rounded-md p-1.5 text-muted-foreground transition hover:bg-accent hover:text-foreground"
              >
                <Pencil size={14} />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCopy}
                title="Copy response"
                aria-label="Copy response"
                className="rounded-md p-1.5 text-muted-foreground transition hover:bg-accent hover:text-foreground"
              >
                <Copy size={14} />
              </button>

              <button
                type="button"
                onClick={() =>
                  setFeedback((current) =>
                    current === "like" ? null : "like"
                  )
                }
                title="Like response"
                aria-label="Like response"
                aria-pressed={feedback === "like"}
                className={`rounded-md p-1.5 transition ${
                  feedback === "like"
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <ThumbsUp size={14} />
              </button>

              <button
                type="button"
                onClick={() =>
                  setFeedback((current) =>
                    current === "dislike" ? null : "dislike"
                  )
                }
                title="Dislike response"
                aria-label="Dislike response"
                aria-pressed={feedback === "dislike"}
                className={`rounded-md p-1.5 transition ${
                  feedback === "dislike"
                    ? "bg-destructive/10 text-destructive"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <ThumbsDown size={14} />
              </button>

              <button
                type="button"
                onClick={handleShare}
                title="Share response"
                aria-label="Share response"
                className="rounded-md p-1.5 text-muted-foreground transition hover:bg-accent hover:text-foreground"
              >
                <Share2 size={14} />
              </button>

              <button
                type="button"
                onClick={onRetry}
                title="Retry response"
                aria-label="Retry response"
                className="rounded-md p-1.5 text-muted-foreground transition hover:bg-accent hover:text-foreground"
              >
                <RefreshCw size={14} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
