import React from 'react';
import { useStore } from '../context/StoreContext';

export const WhatsAppButton: React.FC = () => {
  const { settings } = useStore();
  const whatsappNum = settings?.whatsappNumber || '923001234567';
  const cleanNum = whatsappNum.replace(/[^0-9]/g, '');

  const handleClick = () => {
    const url = `https://wa.me/${cleanNum}?text=Hello%20Zerobyte%20Store,%20I%20would%20like%20to%20inquire%20about%20smart%20projectors.`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-40 bg-emerald-600 hover:bg-emerald-500 text-white p-4 rounded-full shadow-2xl transition transform hover:scale-105 flex items-center justify-center group"
      title="Chat on WhatsApp"
    >
      <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24">
        <path d="M12.031 6.172c-3.183 0-5.767 2.584-5.767 5.767 0 1.015.265 1.969.728 2.795l-.775 2.83 2.902-.762c.791.433 1.714.686 2.912.686 3.183 0 5.767-2.584 5.767-5.767s-2.584-5.767-5.767-5.767zm3.366 8.166c-.146.411-.841.765-1.168.814-.326.048-.751.071-1.214-.087-.393-.134-.897-.311-1.554-.593-1.077-.461-1.782-1.551-1.837-1.624-.055-.073-.438-.583-.438-1.112 0-.529.274-.789.371-.896.097-.108.212-.134.283-.134.072 0 .144.001.207.006.202.015.304.027.438.347.135.32 0.457 1.112.497 1.192.04.08.067.173.013.28-.053.107-.08.173-.16.267-.08.093-.167.208-.239.28-.08.08-.163.167-.07.323.093.156.413.681.887 1.103.611.543 1.124.711 1.284.791.16.08.254.067.348-.04.093-.107.4-.467.507-.627.107-.16.214-.133.354-.08.14.053.894.422 1.047.497.153.075.254.113.294.174.04.06.04.347-.106.758z"/>
      </svg>
      <span className="absolute right-full mr-3 bg-zinc-900 text-white text-xs px-3 py-1.5 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none font-medium">
        Order via WhatsApp
      </span>
    </button>
  );
};
