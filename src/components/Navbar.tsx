interface NavbarProps {
  onPlaceBanner: () => void;
  demoMode: boolean;
  onToggleDemo: () => void;
}

export default function Navbar({ onPlaceBanner, demoMode, onToggleDemo }: NavbarProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-[1000] bg-white shadow-md h-14 flex items-center px-4 gap-4">
      <span className="text-xl font-bold text-gray-800 tracking-tight">📍 PickABanner</span>
      <div className="flex-1" />
      <button
        onClick={onToggleDemo}
        className={`text-sm font-semibold px-4 py-2 rounded-lg transition-colors border ${
          demoMode
            ? 'bg-indigo-100 text-indigo-700 border-indigo-300'
            : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
        }`}
      >
        Demographics
      </button>
      <button
        onClick={onPlaceBanner}
        className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
      >
        Place a Banner
      </button>
    </nav>
  );
}
