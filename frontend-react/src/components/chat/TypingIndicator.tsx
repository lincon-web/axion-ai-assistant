
import { motion } from "motion/react";

export default function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="flex items-center gap-3 rounded-2xl rounded-bl-md border border-border bg-card px-4 py-3">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              className="h-1.5 w-1.5 rounded-full bg-primary"
              animate={{
                opacity: [0.35, 1, 0.35],
                y: [0, -3, 0],
              }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                delay: dot * 0.15,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

        <span className="text-xs font-medium text-muted-foreground">
          AXION is thinking
        </span>
      </div>
    </div>
  );
}
