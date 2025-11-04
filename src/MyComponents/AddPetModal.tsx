// Importaciones necesarias
import { motion, AnimatePresence } from "framer-motion"; // Para animaciones del modal
import { X, Upload } from "lucide-react"; // Iconos
import { Button } from "@/components/ui/button"; // Componente de botón de shadcn/ui
import { useState } from "react"; // Hook de React para manejar el estado del formulario
import type { Card } from "../types/card"; // Tipo de datos para una carta/mascota

// Interface que define las props (propiedades) que recibe este componente
interface AddPetModalProps {
  isOpen: boolean; // Indica si el modal está abierto o cerrado
  onClose: () => void; // Función que se ejecuta cuando se cierra el modal
  onAdd: (pet: Omit<Card, "id">) => void; // Función que se ejecuta al agregar una mascota
  // Omit<Card, "id"> significa: toma el tipo Card pero sin el campo "id" (porque se genera automáticamente)
}

// Componente principal del modal
const AddPetModal: React.FC<AddPetModalProps> = ({
  isOpen, // Prop: si está abierto
  onClose, // Prop: función para cerrar
  onAdd, // Prop: función para agregar la mascota
}) => {
  // Estado del formulario: guarda los valores que el usuario escribe
  const [formData, setFormData] = useState({
    name: "", // Nombre de la mascota
    image: "", // URL de la imagen (después de subir) o URL externa
    description: "", // Descripción (opcional)
  });
  const [imageFile, setImageFile] = useState<File | null>(null); // Archivo de imagen seleccionado
  const [imagePreview, setImagePreview] = useState<string | null>(null); // Preview de la imagen
  const [isUploading, setIsUploading] = useState(false); // Estado de carga al subir imagen

  // Función para convertir un archivo a base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result as string;
        // Estimar el tamaño del documento completo (base64 + metadata)
        // Base64 ocupa ~33% más que el archivo original
        const estimatedSize =
          base64String.length +
          (formData.name?.length || 0) +
          (formData.description?.length || 0) +
          100; // +100 para metadata
        const estimatedSizeMB = estimatedSize / (1024 * 1024);

        // Advertir si excede el límite de Firestore (1MB)
        if (estimatedSizeMB > 0.95) {
          alert(
            `⚠️ Advertencia: La imagen podría ser muy grande para Firestore (límite 1MB por documento).\n\nTamaño estimado: ${estimatedSizeMB.toFixed(
              2
            )}MB\n\nSi falla, intenta con una imagen más pequeña o usa una URL externa.`
          );
        }

        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  // Función que se ejecuta cuando el usuario envía el formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Previene que la página se recargue al enviar el formulario

    // Valida que los campos obligatorios estén llenos
    if (!formData.name) {
      alert("Por favor, ingresa el nombre de la mascota");
      return;
    }

    if (!formData.image && !imageFile) {
      alert("Por favor, sube una imagen o ingresa una URL");
      return;
    }

    try {
      setIsUploading(true);
      let imageUrl = formData.image;

      // Si hay un archivo seleccionado, convertirlo a base64
      if (imageFile) {
        // Validar tamaño del archivo (máximo 3MB)
        // NOTA: Firestore tiene límite de 1MB por documento completo
        // Base64 ocupa ~33% más que el archivo original
        // Para imágenes > ~700KB, se recomienda usar URL externa
        if (imageFile.size > 3 * 1024 * 1024) {
          alert(
            "La imagen es muy grande. Por favor, selecciona una imagen menor a 3MB o usa una URL externa."
          );
          setIsUploading(false);
          return;
        }

        // Advertir si la imagen es grande (más de 700KB)
        // Una imagen de 700KB en base64 = ~930KB, lo cual es seguro para Firestore
        if (imageFile.size > 700 * 1024) {
          const estimatedBase64Size = (imageFile.size * 1.33) / (1024 * 1024);
          if (estimatedBase64Size > 0.9) {
            const shouldContinue = confirm(
              `⚠️ La imagen es grande (${(
                imageFile.size /
                (1024 * 1024)
              ).toFixed(2)}MB).\n\n` +
                `En base64 ocupará aproximadamente ${estimatedBase64Size.toFixed(
                  2
                )}MB.\n` +
                `Firestore tiene un límite de 1MB por documento.\n\n` +
                `¿Deseas intentar subirla de todos modos?\n` +
                `(Recomendado: usa una URL externa o comprime la imagen)`
            );

            if (!shouldContinue) {
              setIsUploading(false);
              return;
            }
          }
        }

        imageUrl = await fileToBase64(imageFile);
      }

      // Llama a la función onAdd pasada como prop, con los datos de la mascota
      await onAdd({
        name: formData.name,
        image: imageUrl,
        description: formData.description || undefined, // Si está vacío, lo convierte en undefined
      });

      // Limpia el formulario después de agregar
      setFormData({ name: "", image: "", description: "" });
      setImageFile(null);
      setImagePreview(null);

      // Cierra el modal
      onClose();
    } catch (error: any) {
      console.error("Error al agregar mascota:", error);

      // Mostrar mensaje de error más descriptivo
      const errorMessage =
        error?.message ||
        "Error al procesar la imagen. Por favor, intenta de nuevo.";
      alert(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  // Función que se ejecuta cada vez que el usuario escribe en algún campo
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    // Actualiza el estado del formulario con el nuevo valor
    // [e.target.name] es una forma dinámica de actualizar el campo correcto
    // Por ejemplo: si el campo se llama "name", actualiza formData.name
    setFormData({
      ...formData, // Mantiene los valores anteriores
      [e.target.name]: e.target.value, // Actualiza solo el campo que cambió
    });
  };

  // Función que se ejecuta cuando el usuario selecciona un archivo de imagen
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar que sea una imagen
      if (!file.type.startsWith("image/")) {
        alert("Por favor, selecciona un archivo de imagen");
        return;
      }

      // Validar tamaño (máximo 3MB)
      // NOTA: Firestore tiene límite de 1MB por documento, base64 ocupa ~33% más espacio
      // Para imágenes grandes, se recomienda usar URL externa
      if (file.size > 3 * 1024 * 1024) {
        alert(
          "La imagen es muy grande. Por favor, selecciona una imagen menor a 3MB o usa una URL externa."
        );
        return;
      }

      setImageFile(file);

      // Crear preview de la imagen
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Limpiar el campo de URL si hay un archivo
      setFormData({ ...formData, image: "" });
    }
  };

  // Función para limpiar la imagen seleccionada
  const handleClearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setFormData({ ...formData, image: "" });
  };

  return (
    // AnimatePresence permite animaciones al aparecer/desaparecer
    <AnimatePresence>
      {/* Solo renderiza el modal si isOpen es true */}
      {isOpen && (
        <>
          {/* Overlay: fondo oscuro que cubre toda la pantalla */}
          <motion.div
            initial={{ opacity: 0 }} // Estado inicial: invisible
            animate={{ opacity: 1 }} // Estado animado: visible
            exit={{ opacity: 0 }} // Estado al cerrar: vuelve a invisible
            onClick={onClose} // Al hacer clic en el fondo, cierra el modal
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-0 md:p-4"
            // fixed: posición fija en la pantalla
            // inset-0: ocupa toda la pantalla (top: 0, right: 0, bottom: 0, left: 0)
            // bg-black/50: fondo negro semitransparente (50% opacidad)
            // z-50: z-index alto para estar sobre otros elementos
            // p-0: sin padding en mobile para usar todo el espacio, md:p-4: padding normal en desktop
          >
            {/* Contenedor del modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }} // Inicio: invisible, pequeño y abajo
              animate={{ opacity: 1, scale: 1, y: 0 }} // Animación: visible, tamaño normal, posición correcta
              exit={{ opacity: 0, scale: 0.8, y: 20 }} // Salida: vuelve a invisible y pequeño
              onClick={(e) => e.stopPropagation()} // Evita que el clic en el modal cierre el overlay
              className="bg-white dark:bg-slate-800 rounded-t-2xl md:rounded-xl shadow-2xl max-w-md w-full h-full md:h-auto p-5 md:p-6 relative max-h-[100vh] md:max-h-[90vh] overflow-y-auto"
              // bg-white: fondo blanco (gris oscuro en modo oscuro)
              // rounded-t-2xl: bordes redondeados solo arriba en mobile (estilo mobile-first)
              // md:rounded-xl: bordes redondeados completos en desktop
              // shadow-2xl: sombra grande
              // max-w-md: ancho máximo medio
              // h-full: altura completa en mobile, md:h-auto: altura automática en desktop
              // p-5: padding cómodo en mobile, md:p-6: padding normal en desktop
              // max-h-[100vh]: altura máxima completa en mobile, md:max-h-[90vh]: 90% en desktop
              // overflow-y-auto: permite scroll si el contenido es muy largo
              // relative: posición relativa para el botón de cerrar
            >
              {/* Botón para cerrar el modal */}
              <Button
                variant="ghost" // Estilo de botón sin fondo
                size="icon" // Solo muestra el icono
                onClick={onClose} // Al hacer clic, cierra el modal
                className="absolute top-3 right-3 md:top-4 md:right-4 z-10 w-8 h-8 md:w-10 md:h-10"
                // top-3 right-3: posición cómoda en mobile, md:top-4 md:right-4: posición normal en desktop
                // z-10: asegura que esté sobre el contenido
                // w-8 h-8: tamaño más grande en mobile para fácil toque, md:w-10 md:h-10: tamaño normal en desktop
              >
                <X className="w-5 h-5 md:w-5 md:h-5" /> {/* Icono X */}
              </Button>

              {/* Formulario */}
              <form
                onSubmit={handleSubmit}
                className="space-y-4 md:space-y-4 mt-0 md:mt-2"
              >
                {/* Título del formulario */}
                <h3 className="text-lg md:text-2xl font-bold text-gray-900 dark:text-white mb-4 md:mb-4 pr-8 md:pr-0">
                  {/* pr-8: padding derecho para que no se sobreponga con el botón cerrar */}
                  Agregar Nueva Mascota
                </h3>

                {/* Campo: Nombre de la mascota */}
                <div className="space-y-2">
                  <label
                    htmlFor="name" // Conecta el label con el input
                    className="text-sm md:text-sm font-medium text-gray-700 dark:text-gray-300 block"
                  >
                    Nombre * {/* * indica que es obligatorio */}
                  </label>
                  <input
                    id="name" // ID que conecta con el label
                    name="name" // Nombre del campo (se usa en handleChange)
                    type="text" // Tipo de input: texto
                    required // Campo obligatorio (validación HTML)
                    value={formData.name} // Valor controlado desde el estado
                    onChange={handleChange} // Se ejecuta al escribir
                    className="w-full px-4 py-3 md:px-3 md:py-2 text-base md:text-base border border-gray-300 dark:border-gray-700 rounded-lg md:rounded-md bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-400"
                    // w-full: ancho completo
                    // px-4 py-3: padding más grande en mobile para fácil toque, md:px-3 md:py-2: normal en desktop
                    // text-base: tamaño base en mobile (mejor para lectura), md:text-base: tamaño normal en desktop
                    // border: borde
                    // rounded-lg: bordes más redondeados en mobile, md:rounded-md: normal en desktop
                    // focus:ring-2: anillo de enfoque púrpura al hacer focus
                    placeholder="Ej: Golden Retriever"
                  />
                </div>

                {/* Campo: Imagen - Subir archivo o URL */}
                <div className="space-y-2">
                  <label
                    htmlFor="image"
                    className="text-sm md:text-sm font-medium text-gray-700 dark:text-gray-300 block"
                  >
                    Imagen * {/* Campo obligatorio */}
                  </label>

                  {/* Preview de la imagen si hay una seleccionada */}
                  {imagePreview && (
                    <div className="relative mb-2">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-lg border-2 border-gray-300"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={handleClearImage}
                        className="absolute top-2 right-2 bg-white/90 hover:bg-white"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}

                  {/* Input para subir archivo */}
                  <div className="space-y-2">
                    <label
                      htmlFor="imageFile"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-400 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-[#A2CFFE]" />
                        <p className="text-sm text-gray-700 font-medium">
                          {imageFile
                            ? imageFile.name
                            : "Haz clic para subir una imagen"}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          PNG, JPG o WEBP (máx. 3MB)
                        </p>
                      </div>
                      <input
                        id="imageFile"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageChange}
                      />
                    </label>
                  </div>

                  {/* O usar URL */}
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-gray-300"></span>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white dark:bg-slate-800 px-2 text-gray-500">
                        O
                      </span>
                    </div>
                  </div>

                  <input
                    id="imageUrl"
                    name="image"
                    type="url"
                    value={formData.image}
                    onChange={handleChange}
                    disabled={!!imageFile}
                    className="w-full px-4 py-3 md:px-3 md:py-2 text-base md:text-base border border-gray-300 dark:border-gray-700 rounded-lg md:rounded-md bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="https://ejemplo.com/imagen.jpg"
                  />
                </div>

                {/* Campo: Descripción (opcional) */}
                <div className="space-y-2">
                  <label
                    htmlFor="description"
                    className="text-sm md:text-sm font-medium text-gray-700 dark:text-gray-300 block"
                  >
                    Descripción {/* No tiene *, es opcional */}
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description} // Valor desde el estado
                    onChange={handleChange} // Actualiza al escribir
                    rows={4} // 4 filas en mobile para más espacio, 3 en desktop
                    className="w-full px-4 py-3 md:px-3 md:py-2 text-base md:text-base border border-gray-300 dark:border-gray-600 rounded-lg md:rounded-md bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-400 resize-none"
                    // px-4 py-3: padding más grande en mobile para fácil toque
                    // text-base: tamaño base en mobile para mejor legibilidad
                    // resize-none: no permite redimensionar el textarea
                    placeholder="Ej: Un perro amigable y leal"
                  />
                </div>

                {/* Botones de acción */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2 md:pt-4">
                  {/* Botón Cancelar */}
                  <Button
                    type="button" // type="button" evita que envíe el formulario
                    variant="outline" // Estilo con borde
                    onClick={onClose} // Al hacer clic, cierra el modal
                    className="flex-1 py-3 md:py-2 text-base md:text-sm order-2 sm:order-1"
                    // flex-1: ocupa el mismo espacio que el otro botón
                    // py-3: altura más grande en mobile para fácil toque, md:py-2: normal en desktop
                    // text-base: texto más grande en mobile, md:text-sm: normal en desktop
                    // order-2: en mobile va abajo, sm:order-1: en desktop va a la izquierda
                  >
                    Cancelar
                  </Button>

                  {/* Botón Agregar Mascota */}
                  <Button
                    type="submit" // type="submit" envía el formulario al hacer clic
                    disabled={isUploading} // Deshabilitar mientras se sube
                    className="flex-1 bg-gray-600 dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 py-3 md:py-2 text-base md:text-sm order-1 sm:order-2 disabled:opacity-50"
                    // flex-1: ocupa el mismo espacio que el otro botón
                    // bg-gray-600 dark:bg-gray-700: fondo rosa pastel
                    // hover:bg-gray-700 dark:hover:bg-gray-600: más oscuro al pasar el mouse
                    // py-3: altura más grande en mobile para fácil toque, md:py-2: normal en desktop
                    // text-base: texto más grande en mobile, md:text-sm: normal en desktop
                    // order-1: en mobile va arriba (primero), sm:order-2: en desktop va a la derecha
                  >
                    {isUploading ? "Subiendo..." : "Agregar Mascota"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AddPetModal;
