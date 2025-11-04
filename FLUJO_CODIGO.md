# 📖 Flujo de Código - Petbook

## 🎯 Resumen General

Petbook es una aplicación web para compartir y guardar fotos de mascotas. Los usuarios pueden subir imágenes de sus mascotas, verlas en un álbum estilo Pokémon card, y visualizarlas en un formato minimalista con colores grises.

---

## 📁 Estructura del Proyecto

```
src/
├── App.tsx                 # Componente principal de la aplicación
├── main.tsx               # Punto de entrada de React
├── MyComponents/          # Componentes personalizados
│   ├── Navbar.tsx         # Barra de navegación (solo logo)
│   ├── AlbumView.tsx      # Vista principal del álbum de mascotas
│   ├── CardDetail.tsx     # Modal para ver detalle de una mascota
│   ├── AddPetModal.tsx    # Modal para agregar nueva mascota
│   └── Footer.tsx         # Pie de página
├── lib/
│   ├── firebase.ts        # Configuración de Firebase
│   ├── firestore.ts       # Funciones para leer/escribir en Firestore
│   └── storage.ts         # Funciones para subir imágenes (no usado actualmente)
├── types/
│   └── card.ts            # Tipo de datos para una mascota
└── hooks/
    └── useTheme.ts        # Hook para tema claro/oscuro (no usado actualmente)
```

---

## 🔄 Flujo Principal de la Aplicación

### 1. **App.tsx** - Punto de Entrada

```tsx
App.tsx
├── Renderiza Navbar (solo logo)
├── Renderiza AlbumView (contenido principal)
└── Renderiza Footer
```

**Responsabilidades:**
- Estructura general de la aplicación
- Fondo gris minimalista
- Layout con flexbox para que el footer quede abajo

---

### 2. **Navbar.tsx** - Barra de Navegación

```tsx
Navbar.tsx
└── Muestra solo el logo "Petbook" centrado
```

**Características:**
- Diseño minimalista
- Solo muestra el logo y nombre
- Sin botones ni navegación

---

### 3. **AlbumView.tsx** - Componente Principal ⭐

Este es el componente más importante. Aquí sucede toda la lógica:

#### 3.1 Estado Inicial

```tsx
useState:
├── currentPage: página actual (1, 2, 3...)
├── selectedCard: mascota seleccionada para ver detalle
├── isCardDetailOpen: si el modal de detalle está abierto
├── isAddPetModalOpen: si el modal de agregar está abierto
├── allCards: todas las mascotas desde Firestore
└── loading: si está cargando datos
```

#### 3.2 Carga de Datos (useEffect)

```tsx
useEffect (al montar el componente):
└── loadPets()
    ├── Llama a getPets() desde firestore.ts
    ├── getPets() obtiene todas las mascotas de Firestore
    ├── Asigna IDs numéricos (1, 2, 3...)
    └── Guarda en allCards
```

#### 3.3 Paginación

```tsx
Paginación:
├── cardsPerPage = 8 (siempre 8 cartas por página)
├── totalPages = Math.ceil(allCards.length / 8)
└── currentCards = slice de allCards según currentPage
    └── Si hay menos de 8, completa con cartas vacías (id: -1)
```

#### 3.4 Renderizado

```tsx
AlbumView renderiza:
├── Título "Álbum de Mascotas"
├── Botón "+" para agregar mascota
├── Contador de mascotas
├── Álbum con 8 cartas (4 izquierda, 4 derecha)
│   ├── Si carta tiene id !== -1: muestra imagen, nombre, descripción
│   └── Si carta tiene id === -1: muestra placeholder 🃏
├── Flechas de navegación (desktop)
├── Botones de navegación (mobile)
└── Indicador de página
```

#### 3.5 Eventos

```tsx
Eventos:
├── handleCardClick(card)
│   ├── Guarda la carta en selectedCard
│   └── Abre CardDetail modal
├── handleAddPet(petData)
│   ├── Llama a addPet() desde firestore.ts
│   ├── addPet() guarda en Firestore
│   └── Recarga las mascotas con getPets()
└── goToPage(page)
    └── Cambia currentPage
```

---

### 4. **AddPetModal.tsx** - Modal para Agregar Mascota

#### 4.1 Estado del Formulario

```tsx
useState:
├── formData: { name, image, description }
├── imageFile: archivo de imagen seleccionado
├── imagePreview: preview de la imagen (base64)
└── isUploading: si está subiendo
```

#### 4.2 Flujo de Agregar Mascota

```tsx
Usuario llena formulario:
├── Nombre (obligatorio)
├── Imagen:
│   ├── Opción 1: Subir archivo (máx. 3MB)
│   │   ├── Se convierte a base64
│   │   ├── Validación de tamaño
│   │   └── Preview de imagen
│   └── Opción 2: URL externa
└── Descripción (opcional)

handleSubmit():
├── Valida campos obligatorios
├── Si hay archivo:
│   ├── Valida tamaño (máx. 3MB)
│   ├── Convierte a base64 con FileReader
│   └── Advertencia si es muy grande (>700KB)
├── Llama a onAdd(petData)
│   └── onAdd es handleAddPet de AlbumView
└── Cierra modal y limpia formulario
```

**Nota importante:** Las imágenes se guardan como base64 en Firestore porque no se puede usar Firebase Storage. El límite de Firestore es 1MB por documento, por eso se recomienda imágenes <700KB.

---

### 5. **CardDetail.tsx** - Modal de Detalle

```tsx
CardDetail recibe:
├── card: Card | null (la mascota a mostrar)
├── isOpen: boolean
└── onClose: función para cerrar

Renderiza:
├── Overlay oscuro
├── Modal con:
│   ├── Botón cerrar (X)
│   └── Carta estilo Pokémon:
│       ├── Imagen ocupa toda la carta
│       ├── Nombre en pill arriba-izquierda
│       └── Descripción en pill abajo-izquierda
```

---

### 6. **Firestore.ts** - Conexión con Base de Datos

#### 6.1 addPet()

```tsx
addPet(petData):
├── Recibe: { name, image, description }
├── Crea documento en colección "pets"
├── Agrega timestamp createdAt
└── Guarda en Firestore
```

#### 6.2 getPets()

```tsx
getPets():
├── Obtiene todos los documentos de "pets"
├── Ordena por createdAt (más recientes primero)
├── Itera sobre cada documento
├── Asigna IDs numéricos (1, 2, 3...)
└── Retorna array de Card[]
```

---

### 7. **Tipos de Datos**

#### Card (types/card.ts)

```typescript
interface Card {
  id: number;           // ID numérico (1, 2, 3...)
  name: string;         // Nombre de la mascota
  image: string;         // URL o base64 de la imagen
  description?: string;  // Descripción (opcional)
}
```

---

## 🎨 Sistema de Colores

### Diseño Minimalista en Gris

```
Fondos:
├── App: bg-gray-50 (claro) / bg-gray-900 (oscuro)
├── Navbar: bg-white (claro) / bg-gray-900 (oscuro)
├── Álbum: bg-gray-200 (claro) / bg-gray-800 (oscuro)
└── Cartas: bg-white con border-gray-300

Textos:
├── Títulos: text-gray-800 (claro) / text-gray-200 (oscuro)
├── Textos: text-gray-600 (claro) / text-gray-400 (oscuro)
└── Descriptions: text-gray-500 (claro) / text-gray-400 (oscuro)

Botones:
├── Normal: bg-gray-600 (claro) / bg-gray-700 (oscuro)
├── Hover: bg-gray-700 (claro) / bg-gray-600 (oscuro)
└── Deshabilitado: opacity-50
```

---

## 🔑 Funciones Clave

### En AlbumView.tsx

1. **loadPets()**: Carga mascotas desde Firestore al iniciar
2. **handleCardClick()**: Abre modal de detalle
3. **handleAddPet()**: Agrega nueva mascota y recarga lista
4. **goToPage()**: Cambia de página en el álbum
5. **currentCards**: Calcula qué 8 cartas mostrar en la página actual

### En AddPetModal.tsx

1. **fileToBase64()**: Convierte archivo a base64
2. **handleImageChange()**: Maneja selección de archivo
3. **handleSubmit()**: Valida y envía formulario
4. **handleClearImage()**: Limpia imagen seleccionada

### En firestore.ts

1. **addPet()**: Guarda mascota en Firestore
2. **getPets()**: Obtiene todas las mascotas de Firestore

---

## 📊 Flujo Completo de Datos

```
Usuario sube mascota:
1. AddPetModal recibe datos del formulario
2. Convierte imagen a base64 (si es archivo)
3. Llama handleAddPet() de AlbumView
4. handleAddPet() llama addPet() de firestore.ts
5. addPet() guarda en Firestore
6. handleAddPet() recarga con getPets()
7. getPets() obtiene todas las mascotas
8. AlbumView actualiza allCards
9. currentCards se recalcula automáticamente
10. Se renderizan las nuevas cartas
```

```
Usuario hace clic en carta:
1. handleCardClick(card) guarda card en selectedCard
2. Abre CardDetail modal
3. CardDetail muestra imagen, nombre y descripción
4. Usuario cierra modal
5. selectedCard se limpia
```

---

## 🎯 Características Especiales

### 1. Siempre 8 Cartas por Página

```tsx
// Si hay menos de 8 mascotas, se completan con cartas vacías
const emptyCards = [];
for (let i = pageCards.length; i < 8; i++) {
  emptyCards.push({ id: -1, name: "", image: "", description: "" });
}
```

### 2. Imágenes en Base64

```tsx
// Las imágenes se guardan como base64 en Firestore
// Formato: "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
```

### 3. Diseño Responsive

- Mobile: 2 columnas (1 carta por columna)
- Desktop: 2 secciones lado a lado (4 cartas cada una)
- Navegación: Flechas en desktop, botones en mobile

---

## 📝 Notas Importantes

1. **Firestore Rules**: Deben permitir lectura y escritura en la colección "pets"
2. **Límite de Imágenes**: Máximo 3MB, pero recomendado <700KB para que quepa en Firestore
3. **IDs**: Se generan automáticamente como números secuenciales (1, 2, 3...)
4. **Paginación**: Siempre muestra 8 cartas, incluso si hay menos mascotas
5. **Modo Oscuro**: Funciona automáticamente con las clases `dark:` de Tailwind

---

## 🚀 Próximos Pasos Posibles

- [ ] Agregar edición de mascotas
- [ ] Agregar eliminación de mascotas
- [ ] Implementar búsqueda
- [ ] Agregar categorías/tags
- [ ] Implementar Firebase Storage para imágenes grandes
- [ ] Agregar autenticación de usuarios

---

Este flujo explica cómo funciona toda la aplicación de principio a fin. Cada componente tiene una responsabilidad clara y trabaja en conjunto para crear la experiencia completa.

