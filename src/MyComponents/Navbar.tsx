import { Heart } from "lucide-react";

export function Navbar() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-gray-900/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-gray-900/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-center">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
              Petbook
            </h1>
          </div>
        </div>
      </div>
    </nav>
  );
}
