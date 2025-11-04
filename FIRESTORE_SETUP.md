# Configuración de Firebase

## Configurar Reglas de Seguridad de Firestore

Para que la aplicación funcione, necesitas configurar las reglas de seguridad de Firestore.

### Pasos:

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto: `petbook-404d8`
3. En el menú lateral, ve a **Firestore Database**
4. Haz clic en la pestaña **Rules**
5. Reemplaza las reglas actuales con:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Reglas para la colección de mascotas
    match /pets/{petId} {
      // Permitir lectura a todos
      allow read: if true;
      // Permitir escritura a todos (crear, actualizar, eliminar)
      allow create: if true;
      allow update: if true;
      allow delete: if true;
    }
  }
}
```

6. Haz clic en **Publish** para publicar las reglas

### Nota de Seguridad

⚠️ **Estas reglas permiten que cualquier persona pueda leer y escribir en la base de datos.**

Para producción, deberías usar autenticación. Ejemplo de reglas más seguras:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /pets/{petId} {
      // Todos pueden leer
      allow read: if true;
      // Solo usuarios autenticados pueden escribir
      allow create: if request.auth != null;
      allow update: if request.auth != null;
      allow delete: if request.auth != null;
    }
  }
}
```

### Estructura de Datos

La colección `pets` almacena documentos con esta estructura:

```typescript
{
  name: string;           // Nombre de la mascota
  image: string;          // URL de la imagen (desde Storage o externa)
  description?: string;   // Descripción (opcional)
  createdAt: Timestamp;   // Fecha de creación (automático)
}
```

## Habilitar y Configurar Firebase Storage

Para que los usuarios puedan subir imágenes, primero necesitas habilitar Firebase Storage.

### Paso 1: Habilitar Firebase Storage

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto: `petbook-404d8`
3. En el menú lateral, busca **Storage**
4. Si no está habilitado, haz clic en **Get started** o **Comenzar**
5. Se abrirá un modal de configuración:
   - **Security rules**: Selecciona "Start in test mode" o "Comenzar en modo de prueba"
   - **Cloud Storage location**: Selecciona una ubicación cercana (por ejemplo, `us-central1` o `southamerica-east1`)
6. Haz clic en **Done** o **Listo**

### Paso 2: Configurar Reglas de Seguridad

Una vez habilitado Storage:

1. En la pestaña **Rules** de Storage
2. Reemplaza las reglas actuales con:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Reglas para las imágenes de mascotas
    match /pets/{allPaths=**} {
      // Permitir lectura a todos
      allow read: if true;
      // Permitir escritura a todos (subir imágenes)
      allow write: if true;
    }
  }
}
```

6. Haz clic en **Publish** para publicar las reglas

### Nota de Seguridad

⚠️ **Estas reglas permiten que cualquier persona pueda leer y escribir en Storage.**

Para producción, deberías usar autenticación. Ejemplo de reglas más seguras:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /pets/{allPaths=**} {
      // Todos pueden leer
      allow read: if true;
      // Solo usuarios autenticados pueden subir
      allow write: if request.auth != null 
                   && request.resource.size < 5 * 1024 * 1024  // Máximo 5MB
                   && request.resource.contentType.matches('image/.*');
    }
  }
}
```

