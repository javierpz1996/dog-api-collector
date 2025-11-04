import { collection, addDoc, getDocs, query, orderBy, Timestamp } from "firebase/firestore";
import { db } from "./firebase";
import type { Card } from "../types/card";

// Nombre de la colección en Firestore
const PETS_COLLECTION = "pets";

/**
 * Agrega una nueva mascota a Firestore
 */
export const addPet = async (petData: Omit<Card, "id">): Promise<void> => {
  try {
    await addDoc(collection(db, PETS_COLLECTION), {
      ...petData,
      createdAt: Timestamp.now(),
    });
  } catch (error) {
    console.error("Error al agregar mascota:", error);
    throw error;
  }
};

/**
 * Obtiene todas las mascotas de Firestore
 */
export const getPets = async (): Promise<Card[]> => {
  try {
    // Intentar ordenar por createdAt, si falla, obtener sin ordenar
    let q;
    try {
      q = query(collection(db, PETS_COLLECTION), orderBy("createdAt", "desc"));
    } catch {
      // Si falla (por ejemplo, no hay índices), obtener sin ordenar
      q = query(collection(db, PETS_COLLECTION));
    }
    
    const querySnapshot = await getDocs(q);
    
    const pets: Card[] = [];
    let counter = 1;
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      if (data.name && data.image) {
        pets.push({
          id: counter++, // Usar un contador para mantener IDs numéricos
          name: data.name,
          image: data.image,
          description: data.description || undefined,
        });
      }
    });
    
    return pets;
  } catch (error) {
    console.error("Error al obtener mascotas:", error);
    // Retornar array vacío en caso de error para que la app no se rompa
    return [];
  }
};

