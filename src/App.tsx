import { Navbar } from "./MyComponents/Navbar";
import { Footer } from "./MyComponents/Footer";
import AlbumView from "./MyComponents/AlbumView";

function App() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <Navbar />
      <div className="container mx-auto px-4 py-8 flex-1">
        <AlbumView />
      </div>
      <Footer />
    </div>
  );
}

export default App;
