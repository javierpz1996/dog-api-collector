import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Card } from "../types/card";

interface CardDetailProps {
  card: Card | null;
  isOpen: boolean;
  onClose: () => void;
}

const CardDetail: React.FC<CardDetailProps> = ({ card, isOpen, onClose }) => {
  if (!card) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-md w-full p-6 relative"
            >
              {/* Close button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="absolute top-4 right-4"
              >
                <X className="w-5 h-5" />
              </Button>

              {/* Card Image */}
              <div className="mb-4">
                <div className="w-full max-w-sm mx-auto rounded-xl shadow-lg border-2 border-gray-300 dark:border-gray-700 bg-white relative overflow-hidden">
                  <div
                    className="w-full relative"
                    style={{
                      aspectRatio: "2.5/3.5",
                    }}
                  >
                    {/* Imagen - ocupa toda la carta */}
                    <img
                      src={card.image}
                      alt={card.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        const fallback = e.currentTarget
                          .nextElementSibling as HTMLElement;
                        if (fallback) {
                          fallback.style.display = "flex";
                        }
                      }}
                    />
                    <div className="text-4xl hidden items-center justify-center w-full h-full bg-gray-100 absolute inset-0">
                      🃏
                    </div>

                    {/* Nombre en pill arriba */}
                    <div className="absolute top-3 left-3 md:top-4 md:left-4 z-10">
                      <div className="bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-md">
                        <h3 className="text-base md:text-lg font-semibold text-gray-700 dark:text-gray-300">
                          {card.name}
                        </h3>
                      </div>
                    </div>

                    {/* Descripción en pill abajo */}
                    {card.description && (
                      <div className="absolute bottom-3 left-3 right-3 md:bottom-4 md:left-4 md:right-4 z-10">
                        <div className="bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-md">
                          <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                            {card.description}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CardDetail;

