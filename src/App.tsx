import React, { useState } from 'react';
import KaitoTubeApp from './KaitoTubeApp';
import KaitoNicoApp from './nico/KaitoNicoApp';
import IptvApp from './IptvApp';

export type ActiveService = 'kaito-tube' | 'kaito-nico' | 'iptv';

export default function App() {
  const [activeApp, setActiveApp] = useState<ActiveService>('kaito-tube');

  if (activeApp === 'kaito-nico') {
    return <KaitoNicoApp activeApp={activeApp} onSwitchApp={setActiveApp} />;
  }
  if (activeApp === 'iptv') {
    return <IptvApp activeApp={activeApp} onSwitchApp={setActiveApp} />;
  }
  return <KaitoTubeApp activeApp={activeApp} onSwitchApp={setActiveApp} />;
}
