import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

/**
 * Sube una imagen a Firebase Storage y retorna su URL de descarga
 */
export const uploadImage = async (file: File): Promise<string> => {
  try {
    // Crear una referencia única para la imagen
    const timestamp = Date.now();
    const fileName = `pets/${timestamp}_${file.name}`;
    const storageRef = ref(storage, fileName);

    // Subir el archivo
    await uploadBytes(storageRef, file);

    // Obtener la URL de descarga
    const downloadURL = await getDownloadURL(storageRef);
    
    return downloadURL;
  } catch (error: any) {
    console.error("Error al subir imagen:", error);
    
    // Mensajes de error más descriptivos
    if (error?.code === 'storage/unauthorized') {
      throw new Error("No tienes permisos para subir imágenes. Verifica las reglas de Storage en Firebase Console.");
    } else if (error?.code === 'storage/canceled') {
      throw new Error("La subida fue cancelada.");
    } else if (error?.code === 'storage/unknown') {
      throw new Error("Error desconocido. Asegúrate de que Firebase Storage esté habilitado en tu proyecto.");
    } else if (error?.message?.includes('CORS') || error?.message?.includes('preflight')) {
      throw new Error("Error de CORS. Asegúrate de que Firebase Storage esté habilitado y configurado correctamente en Firebase Console.");
    }
    
    throw error;
  }
};

