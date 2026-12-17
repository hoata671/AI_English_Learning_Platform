import { motion } from "framer-motion";

function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="flex items-center gap-1 rounded-2xl border border-line bg-white px-4 py-3 shadow-sm">
        {[0, 1, 2].map((item) => (
          <motion.span
            animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
            className="h-2 w-2 rounded-full bg-muted"
            key={item}
            transition={{ duration: 0.9, repeat: Infinity, delay: item * 0.12 }}
          />
        ))}
      </div>
    </div>
  );
}

export default TypingIndicator;

