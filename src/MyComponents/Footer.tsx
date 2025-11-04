import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-8">
        {/* Logo y Descripción */}
        <div className="flex flex-col gap-4 mb-8">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
              Petbook
            </h3>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Comparte y guarda las fotos de tus mascotas favoritas. Sumate a tu mascota al album, saca enlaces rapidos y siguenos
          </p>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              © {new Date().getFullYear()} Petbook. Todos los derechos reservados.
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Hecho con <Heart className="w-3 h-3 inline text-gray-600 dark:text-gray-400" /> para amantes de mascotas
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

