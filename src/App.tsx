import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import MapView from './components/MapView';
import PlaceBannerModal from './components/PlaceBannerModal';
import DemographicsPanel from './components/DemographicsPanel';
import { fetchBanners } from './lib/api';
import type { Banner } from './lib/types';
import { DEMOGRAPHIC_FIELDS, type Selection } from './lib/demographics';

function defaultSelections(): Selection[] {
  return DEMOGRAPHIC_FIELDS.map(f => ({
    key: f.key,
    color: f.defaultColor,
    enabled: false,
  }));
}

export default function App() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [selections, setSelections] = useState<Selection[]>(defaultSelections);

  useEffect(() => {
    fetchBanners().then(setBanners).catch(console.error);
    const id = setInterval(() => {
      fetchBanners().then(setBanners).catch(console.error);
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="h-screen w-screen relative overflow-hidden">
      <Navbar
        onPlaceBanner={() => setModalOpen(true)}
        demoMode={demoMode}
        onToggleDemo={() => setDemoMode(d => !d)}
      />
      <MapView banners={banners} demoMode={demoMode} demoSelections={selections} />
      {demoMode && (
        <DemographicsPanel
          selections={selections}
          onChange={setSelections}
          onClose={() => setDemoMode(false)}
        />
      )}
      <PlaceBannerModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={(banner) => setBanners((prev) => [banner, ...prev])}
      />
    </div>
  );
}
