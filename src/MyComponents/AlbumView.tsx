import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import type { Card } from "../types/card";
import CardDetail from "./CardDetail";
import AddPetModal from "./AddPetModal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { getPets, addPet } from "../lib/firestore";

const AlbumView: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [isCardDetailOpen, setIsCardDetailOpen] = useState(false);
  const [isAddPetModalOpen, setIsAddPetModalOpen] = useState(false);
  const [allCards, setAllCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar mascotas de Firestore al montar el componente
  useEffect(() => {
    const loadPets = async () => {
      try {
        setLoading(true);
        const pets = await getPets();
        setAllCards(pets);
      } catch (error) {
        console.error("Error al cargar mascotas:", error);
      } finally {
        setLoading(false);
      }
    };

    loadPets();
  }, []);

  const cardsPerPage = 8; // 8 cartas por página (4 en cada sección)

  // Calcular el número total de páginas (mínimo 1 página)
  const totalPages = Math.max(1, Math.ceil(allCards.length / cardsPerPage));

  // Obtener las cartas de la página actual, siempre completando hasta 8
  const currentCards = useMemo(() => {
    const startIndex = (currentPage - 1) * cardsPerPage;
    const endIndex = startIndex + cardsPerPage;
    const pageCards = allCards.slice(startIndex, endIndex);

    // Completar hasta 8 cartas con cartas vacías
    const emptyCards: Card[] = [];
    for (let i = pageCards.length; i < cardsPerPage; i++) {
      emptyCards.push({
        id: -1, // ID negativo para identificar cartas vacías
        name: "",
        image: "",
        description: "",
      });
    }

    return [...pageCards, ...emptyCards];
  }, [currentPage, allCards, cardsPerPage]);

  // Función para manejar el clic en una carta
  const handleCardClick = (card: Card) => {
    setSelectedCard(card);
    setIsCardDetailOpen(true);
  };

  // Función para cerrar el detalle de la carta
  const handleCloseCardDetail = () => {
    setIsCardDetailOpen(false);
    setSelectedCard(null);
  };

  // Función para cambiar de página
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Función para agregar una nueva mascota
  const handleAddPet = async (petData: Omit<Card, "id">) => {
    try {
      await addPet(petData);
      // Recargar las mascotas desde Firestore
      const pets = await getPets();
      setAllCards(pets);
    } catch (error) {
      console.error("Error al agregar mascota:", error);
      alert("Error al agregar la mascota. Por favor, intenta de nuevo.");
    }
  };

  if (loading) {
    return (
      <div className="px-2 md:px-0 flex items-center justify-center min-h-[400px]">
        <div className="text-gray-600 dark:text-gray-400 text-lg">
          Cargando mascotas...
        </div>
      </div>
    );
  }

  return (
    <div className="px-2 md:px-0">
      {/* Encabezado del álbum */}
      <div className="text-center mb-4 md:mb-8">
        <div className="flex items-center justify-center gap-6 md:gap-8 mb-2 md:mb-4">
          <h2 className="text-xl md:text-3xl font-bold text-gray-600 dark:text-gray-400 dark:text-gray-300">
            📖 Álbum de Mascotas
          </h2>
          <Button
            onClick={() => setIsAddPetModalOpen(true)}
            className="bg-gray-600 dark:bg-gray-700 dark:bg-gray-600 dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 dark:hover:bg-gray-600 dark:bg-gray-700 text-white"
            size="icon"
          >
            <Plus className="w-4 h-4 md:w-5 md:h-5" />
          </Button>
        </div>
        <div className="text-sm md:text-base text-gray-600 dark:text-gray-400 dark:text-gray-600 dark:text-gray-400">
          {allCards.length} mascotas
        </div>
      </div>

      {/* Contenedor del álbum - siempre mostrar, incluso con cartas vacías */}
      <>
        {/* Contenedor principal del álbum */}
        <div className="flex items-center justify-center gap-2 md:gap-4">
          {/* Flecha izquierda - solo visible en desktop */}
          <motion.button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className={`hidden md:flex w-14 h-14 rounded-full items-center justify-center text-white text-2xl font-bold transition-all duration-200 ${
              currentPage === 1
                ? "bg-gray-600 dark:bg-gray-700 dark:bg-gray-600 dark:bg-gray-700 cursor-not-allowed opacity-50"
                : "bg-gray-600 dark:bg-gray-700 dark:bg-gray-600 dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 dark:hover:bg-gray-600 dark:bg-gray-700 shadow-lg"
            }`}
            whileHover={currentPage !== 1 ? { scale: 1.1 } : {}}
            whileTap={currentPage !== 1 ? { scale: 0.9 } : {}}
          >
            ‹
          </motion.button>

          <div className="relative w-full max-w-[900px]">
            {/* Sombra del contenedor */}
            <div
              className="absolute bg-gray-600 dark:bg-gray-700 dark:bg-gray-200 dark:bg-gray-800 rounded-xl"
              style={{
                width: "100%",
                height: "100%",
                top: "4px",
                left: "4px",
                zIndex: -1,
              }}
            ></div>

            <div className="relative">
              {/* Contenedor de fondo */}
              <div
                className="absolute rounded-xl p-2 md:p-8 bg-gray-600 dark:bg-gray-700 dark:bg-gray-200 dark:bg-gray-800 top-[7px] md:top-[15px] left-[5px] md:left-[10px]"
                style={{
                  width: "100%",
                  height: "100%",
                  zIndex: 0,
                }}
              ></div>

              <div className="relative rounded-xl p-2 md:p-8 shadow-inner w-full bg-gray-200 dark:bg-gray-800/50">
                {/* Contenedor de las dos secciones blancas - mobile y desktop */}
                <div className="flex justify-center items-center h-full relative gap-1 md:gap-[10px]">
                  {/* Sección izquierda - 2x2 grid */}
                  <div className="bg-white rounded-lg p-2 md:p-6 shadow-lg relative flex-1 md:w-[320px] md:pr-[35px] max-w-[48%] md:max-w-none">
                    {/* Círculos violetas del lado derecho - solo en desktop */}
                    <div
                      className="hidden md:flex absolute top-1/2 transform -translate-y-1/2 flex-col"
                      style={{ gap: "2.1rem", right: "3px" }}
                    >
                      {Array.from({ length: 6 }).map((_, index) => (
                        <div
                          key={index}
                          className="bg-gray-600 dark:bg-gray-700 dark:bg-gray-600 dark:bg-gray-700 rounded-full"
                          style={{ width: "23px", height: "23px" }}
                        ></div>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-1 md:gap-4 h-full">
                      {currentCards.slice(0, 4).map((card, index) => {
                        const isEmpty = card.id === -1;
                        return (
                          <motion.div
                            key={card.id !== -1 ? card.id : `empty-${index}`}
                            className={`relative ${
                              isEmpty ? "cursor-default" : "cursor-pointer"
                            }`}
                            style={{
                              aspectRatio: "2.5/3.5",
                              width: "100%",
                            }}
                            initial={{ opacity: 0, scale: 0.8, rotate: -3 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.1 }}
                            whileHover={
                              !isEmpty ? { scale: 1.05, rotate: 1 } : {}
                            }
                            whileTap={!isEmpty ? { scale: 0.95 } : {}}
                            onClick={
                              !isEmpty ? () => handleCardClick(card) : undefined
                            }
                          >
                            <div
                              className={`w-full h-full rounded-xl shadow-lg border-2 ${
                                isEmpty
                                  ? "border-gray-200 bg-gray-50"
                                  : "border-gray-300 dark:border-gray-700 bg-white"
                              } relative overflow-hidden`}
                            >
                              {isEmpty ? (
                                // Carta vacía - placeholder
                                <div className="w-full h-full flex items-center justify-center bg-gray-50">
                                  <div className="text-gray-300 text-2xl md:text-4xl">
                                    🃏
                                  </div>
                                </div>
                              ) : (
                                <>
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
                                  {card.name && (
                                    <div className="absolute top-2 left-2 md:top-3 md:left-3 z-10">
                                      <div className="bg-white/90 backdrop-blur-sm rounded-full px-2 py-0.5 md:px-3 md:py-1 shadow-md">
                                        <h3 className="text-[6px] md:text-xs font-semibold text-gray-700 dark:text-gray-300 truncate">
                                          {card.name}
                                        </h3>
                                      </div>
                                    </div>
                                  )}

                                  {/* Descripción en pill abajo */}
                                  {card.description && (
                                    <div className="absolute bottom-2 left-2 right-2 md:bottom-3 md:left-3 md:right-3 z-10">
                                      <div className="bg-white/90 backdrop-blur-sm rounded-full px-2 py-0.5 md:px-3 md:py-1 shadow-md">
                                        <p className="text-[5px] md:text-[8px] text-gray-500 dark:text-gray-400 line-clamp-1 md:line-clamp-2">
                                          {card.description}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sección derecha - 2x2 grid */}
                  <div className="bg-white rounded-lg p-2 md:p-6 shadow-lg relative flex-1 md:w-[320px] md:pl-[35px] max-w-[48%] md:max-w-none">
                    {/* Círculos violetas del lado izquierdo - solo en desktop */}
                    <div
                      className="hidden md:flex absolute top-1/2 transform -translate-y-1/2 flex-col"
                      style={{ gap: "2.1rem", left: "3px" }}
                    >
                      {Array.from({ length: 6 }).map((_, index) => (
                        <div
                          key={index}
                          className="bg-gray-600 dark:bg-gray-700 dark:bg-gray-600 dark:bg-gray-700 rounded-full"
                          style={{ width: "23px", height: "23px" }}
                        ></div>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-1 md:gap-4 h-full">
                      {currentCards.slice(4, 8).map((card, index) => {
                        const isEmpty = card.id === -1;
                        return (
                          <motion.div
                            key={
                              card.id !== -1 ? card.id : `empty-${index + 4}`
                            }
                            className={`relative ${
                              isEmpty ? "cursor-default" : "cursor-pointer"
                            }`}
                            style={{
                              aspectRatio: "2.5/3.5",
                              width: "100%",
                            }}
                            initial={{ opacity: 0, scale: 0.8, rotate: 3 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            transition={{
                              duration: 0.3,
                              delay: (index + 4) * 0.1,
                            }}
                            whileHover={
                              !isEmpty ? { scale: 1.05, rotate: -1 } : {}
                            }
                            whileTap={!isEmpty ? { scale: 0.95 } : {}}
                            onClick={
                              !isEmpty ? () => handleCardClick(card) : undefined
                            }
                          >
                            <div
                              className={`w-full h-full rounded-xl shadow-lg border-2 ${
                                isEmpty
                                  ? "border-gray-200 bg-gray-50"
                                  : "border-gray-300 dark:border-gray-700 bg-white"
                              } relative overflow-hidden`}
                            >
                              {isEmpty ? (
                                // Carta vacía - placeholder
                                <div className="w-full h-full flex items-center justify-center bg-gray-50">
                                  <div className="text-gray-300 text-2xl md:text-4xl">
                                    🃏
                                  </div>
                                </div>
                              ) : (
                                <>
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
                                  {card.name && (
                                    <div className="absolute top-2 left-2 md:top-3 md:left-3 z-10">
                                      <div className="bg-white/90 backdrop-blur-sm rounded-full px-2 py-0.5 md:px-3 md:py-1 shadow-md">
                                        <h3 className="text-[6px] md:text-xs font-semibold text-gray-700 dark:text-gray-300 truncate">
                                          {card.name}
                                        </h3>
                                      </div>
                                    </div>
                                  )}

                                  {/* Descripción en pill abajo */}
                                  {card.description && (
                                    <div className="absolute bottom-2 left-2 right-2 md:bottom-3 md:left-3 md:right-3 z-10">
                                      <div className="bg-white/90 backdrop-blur-sm rounded-full px-2 py-0.5 md:px-3 md:py-1 shadow-md">
                                        <p className="text-[5px] md:text-[8px] text-gray-500 dark:text-gray-400 line-clamp-1 md:line-clamp-2">
                                          {card.description}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Líneas horizontales que conectan los círculos - solo en desktop */}
                <div
                  className="hidden md:flex absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex-col"
                  style={{ gap: "47px" }}
                >
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div
                      key={index}
                      className="rounded-full bg-gray-600 dark:bg-gray-700 dark:bg-gray-200 dark:bg-gray-800"
                      style={{
                        width: "50px",
                        height: "10px",
                        zIndex: 200,
                      }}
                    ></div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Flecha derecha - solo visible en desktop */}
          <motion.button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`hidden md:flex w-14 h-14 rounded-full items-center justify-center text-white text-2xl font-bold transition-all duration-200 ${
              currentPage === totalPages
                ? "bg-gray-600 dark:bg-gray-700 dark:bg-gray-600 dark:bg-gray-700 cursor-not-allowed opacity-50"
                : "bg-gray-600 dark:bg-gray-700 dark:bg-gray-600 dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 dark:hover:bg-gray-600 dark:bg-gray-700 shadow-lg"
            }`}
            whileHover={currentPage !== totalPages ? { scale: 1.1 } : {}}
            whileTap={currentPage !== totalPages ? { scale: 0.9 } : {}}
          >
            ›
          </motion.button>
        </div>

        {/* Indicador de página y navegación mobile */}
        <div className="text-center mt-4 md:mt-6">
          {/* Navegación mobile - solo visible en mobile */}
          <div className="md:hidden flex items-center justify-center gap-3 mb-3">
            <motion.button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xl font-bold transition-all duration-200 ${
                currentPage === 1
                  ? "bg-gray-600 dark:bg-gray-700 dark:bg-gray-600 dark:bg-gray-700 cursor-not-allowed opacity-50"
                  : "bg-gray-600 dark:bg-gray-700 dark:bg-gray-600 dark:bg-gray-700 active:bg-gray-700 dark:active:bg-gray-600 dark:active:bg-gray-600 dark:bg-gray-700 shadow-lg"
              }`}
              whileTap={currentPage !== 1 ? { scale: 0.9 } : {}}
            >
              ‹
            </motion.button>

            <div className="inline-flex items-center bg-gray-600 dark:bg-gray-700 dark:bg-gray-600 dark:bg-gray-700 text-white px-4 py-2 rounded-full text-xs">
              <span className="font-medium">
                Página {currentPage} de {totalPages}
              </span>
            </div>

            <motion.button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xl font-bold transition-all duration-200 ${
                currentPage === totalPages
                  ? "bg-gray-600 dark:bg-gray-700 dark:bg-gray-600 dark:bg-gray-700 cursor-not-allowed opacity-50"
                  : "bg-gray-600 dark:bg-gray-700 dark:bg-gray-600 dark:bg-gray-700 active:bg-gray-700 dark:active:bg-gray-600 dark:active:bg-gray-600 dark:bg-gray-700 shadow-lg"
              }`}
              whileTap={currentPage !== totalPages ? { scale: 0.9 } : {}}
            >
              ›
            </motion.button>
          </div>

          {/* Indicador de página desktop - solo visible en desktop */}
          <div className="hidden md:block">
            <div className="inline-flex items-center space-x-2 bg-gray-600 dark:bg-gray-700 dark:bg-gray-600 dark:bg-gray-700 text-white px-6 py-3 rounded-full text-sm">
              <span className="font-medium">
                Página {currentPage} de {totalPages}
              </span>
            </div>
          </div>
        </div>
      </>

      {/* Modal de detalle de carta */}
      <CardDetail
        card={selectedCard}
        isOpen={isCardDetailOpen}
        onClose={handleCloseCardDetail}
      />

      {/* Modal para agregar mascota */}
      <AddPetModal
        isOpen={isAddPetModalOpen}
        onClose={() => setIsAddPetModalOpen(false)}
        onAdd={handleAddPet}
      />
    </div>
  );
};

export default AlbumView;
