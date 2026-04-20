import React, { useState } from 'react';
import { guestService } from '../services/guestService';
import { Check, X, Send, Loader2 } from 'lucide-react';

interface RSVPSectionProps {
  eventId: string;
  guestId?: string;
  guestName?: string;
  rsvpPhone: string;
  isDemo?: boolean;
}

export const RSVPSection: React.FC<RSVPSectionProps> = ({ eventId, guestId, guestName, rsvpPhone, isDemo }) => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleRSVP = async (status: 'attending' | 'declining') => {
    if (isDemo) {
      if (window.confirm("Hii ni Demo Pekee!\n\nKwenye kadi halisi, mgeni akibonyeza hapa ujumbe utatumwa WhatsApp kwa mwenyeji kuthibitisha ushiriki wake.\n\nJe, ungelipenda kuagiza kadi yako sasa?")) {
        window.open("https://wa.me/255713310721?text=Habari%20ROM%20DIGITAL,%20nahitaji%20mwaliko%20wa%20kidijitali.", "_blank");
      }
      return;
    }
    setLoading(true);
    try {
      // 1. Update Firebase if we have a guestId
      if (guestId) {
        await guestService.updateRSVP(eventId, guestId, status);
      }

      // 2. Open WhatsApp for the direct message
      let cleanPhone = rsvpPhone.replace(/\D/g, '');
      if (cleanPhone.startsWith('0')) cleanPhone = '255' + cleanPhone.substring(1);
      else if (!cleanPhone.startsWith('255')) cleanPhone = '255' + cleanPhone;

      const responseText = status === 'attending' ? "NITASHIRIKI" : "SITASHIRIKI";
      const message = `Habari, mimi ${guestName || "Mgeni"}, nathibitisha kuwa ${responseText} kwenye sherehe yenu. Asante!`;
      const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`;
      
      setSuccess(true);
      window.open(whatsappUrl, '_blank');
    } catch (error) {
      console.error(error);
      alert("Kuna tatizo limetokea. Tafadhali jaribu tena.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-8 border border-pink-100 shadow-sm">
      <p className="text-[13px] uppercase tracking-[0.2em] text-pink-400 font-bold mb-5">Thibitisha Kushiriki (RSVP)</p>
      
      {success ? (
        <div className="text-center py-4 text-green-600 font-bold flex flex-col items-center gap-2">
          <Check className="bg-green-100 p-2 rounded-full" size={40} />
          Ujumbe Umerekodiwa! Asante.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 max-w-[200px] mx-auto">
            <button 
              disabled={loading}
              onClick={() => handleRSVP('attending')}
              className="group relative py-4 bg-green-500 text-white rounded-2xl font-bold text-xs hover:bg-green-600 transition-all shadow-lg shadow-green-500/10 flex flex-col items-center justify-center gap-0.5 overflow-hidden w-full transform active:scale-95"
            >
              <div className="flex items-center gap-2">
                <Check size={16} />
                <span>ASANTE, NITASHIRIKI</span>
              </div>
              <span className="text-[8px] opacity-70 font-normal uppercase tracking-wider">Yes, I'll attend</span>
              {loading && <Loader2 className="absolute inset-0 m-auto animate-spin" size={14} />}
            </button>

            <button 
              disabled={loading}
              onClick={() => handleRSVP('declining')}
              className="group py-3 bg-gray-50 text-gray-400 rounded-2xl font-bold text-xs hover:bg-gray-100 transition-all flex flex-col items-center justify-center gap-0.5 w-full border border-gray-100 transform active:scale-95"
            >
              <div className="flex items-center gap-2">
                <X size={16} />
                <span>ASANTE, SITASHIRIKI</span>
              </div>
              <span className="text-[8px] opacity-70 font-normal uppercase tracking-wider">No, I won't attend</span>
            </button>
          </div>
          <p className="text-[10px] text-gray-400 text-center italic mt-4">Bonyeza kitufe kutuma ujumbe wako WhatsApp ili kuthibitisha ushiriki.</p>
        </div>
      )}
    </div>
  );
};
