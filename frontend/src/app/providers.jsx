'use client';


import { AuthProvider } from '@/context/AuthContext';
import DarkVeil from './../components/DarkVeil';
// Client-only dynamic import (ALLOWED here)


export default function Providers({ children }) {
  return (
    <AuthProvider>
   
  {/* <DarkVeil
  hueShift={0}
  noiseIntensity={0}
  scanlineIntensity={0}
  speed={0.5}
  scanlineFrequency={0}
  warpAmount={0}
/> */}

      <div className="page-container">
        {children}
      </div>
    </AuthProvider>
  );
}
