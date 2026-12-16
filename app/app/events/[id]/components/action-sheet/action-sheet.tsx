import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { ReactNode } from "react";

interface ActionItem {
  icon: ReactNode;
  label: string;
  onClick?: (e:React.MouseEvent) => void;
}

interface ActionSheetProps {
  isOpen: boolean;
  onClose: () => void;
  actions: ActionItem[];
  columns?: 2 | 3 | 4;
}

export function ActionSheet({ isOpen, onClose, actions, columns = 3 }: ActionSheetProps) {
  const gridCols = {
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[4000] bg-black/75 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Action Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ 
              type: "spring", 
              damping: 30, 
              stiffness: 300,
              mass: 0.8
            }}
            className="fixed bottom-0 left-0 right-0 z-[5000] mx-auto max-w-lg"
          >
            <div className="rounded-t-3xl bg-[#16161a] px-6 pb-8 pt-3 text-white shadow-[0_-20px_60px_rgba(0,0,0,0.75)]">
              {/* Handle */}
              <div className="mb-6 flex justify-center">
                <div className="h-1.5 w-14 rounded-full bg-white/20" />
              </div>

              {/* Action Items Grid */}
              <div className={`grid ${gridCols[columns]} gap-3 mb-6`}>
                {actions.map((action, index) => (
                  <motion.button
                    key={index}
                    type="button"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={(e: React.MouseEvent) => {
                      action.onClick?.(e);
                    }}
                    className="group flex flex-col items-center gap-2.5 rounded-2xl bg-[#1f1f25] hover:bg-[#282830] active:scale-95 p-4 transition-all"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl  text-blacvolta-gold transition-transform group-hover:scale-110">
                      {action.icon}
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-zinc-200 text-center">
                      {action.label}
                    </span>
                  </motion.button>
                ))}
              </div>

              {/* Close Button */}
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                onClick={onClose}
                className="w-full rounded-2xl bg-white hover:bg-zinc-200 text-neutral-950 py-3.5 text-base font-semibold transition-colors"
              >
                Close
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
