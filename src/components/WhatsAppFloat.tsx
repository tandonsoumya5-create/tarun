import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const WhatsAppFloat: React.FC = () => {
  const { getWhatsAppUrl } = useApp();

  return (
    <a
      href={getWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Tandon Finance & Insurance on WhatsApp"
      className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#176B87] text-white text-sm font-medium shadow-md hover:bg-[#102B46] transition-colors whitespace-nowrap"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  );
};
