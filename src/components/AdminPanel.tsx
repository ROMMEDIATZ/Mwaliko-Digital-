import React, { useState, useEffect } from 'react';
import { 
  Users, 
  LogOut, 
  Search, 
  Plus, 
  Trash2, 
  Download, 
  Edit3, 
  Save, 
  FileSpreadsheet, 
  Loader2, 
  Image as ImageIcon, 
  Wand2, 
  Send, 
  Scan, 
  Upload, 
  QrCode,
  X,
  Layout,
  Heart,
  Clock
} from 'lucide-react';
import { guestService, Guest } from '../services/guestService';
import { orderService, Order } from '../services/orderService';
import { eventService, EventDetails } from '../services/eventService';
import { GoogleGenAI } from "@google/genai";
import * as XLSX from 'xlsx';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

interface AdminPanelProps {
  onExit: () => void;
  eventId: string;
  staffMode?: boolean;
}

export default function AdminPanel({ onExit, eventId, staffMode = false }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'guests' | 'orders' | 'edit' | 'bash' | 'scan' | 'upload'>(staffMode ? 'scan' : 'guests');
  const [guests, setGuests] = useState<Guest[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [eventData, setEventData] = useState<EventDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSavingEvent, setIsSavingEvent] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingColorIdx, setLoadingColorIdx] = useState<number | null>(null);
  const [isAddGuestOpen, setIsAddGuestOpen] = useState(false);
  const [newGuest, setNewGuest] = useState<Partial<Guest>>({ name: '', title: 'Ndugu', type: 'Single', phone: '' });

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });

    const unsubscribeGuests = guestService.subscribeToAllGuests(eventId, (data) => {
      setGuests(data);
    });

    const unsubscribeOrders = orderService.subscribeToOrders((data) => {
      setOrders(data);
    });

    const unsubscribeEvent = eventService.subscribeToEvent(eventId, (data) => {
      if (data) {
        setEventData(data);
      } else {
        const initialData: EventDetails = {
          id: eventId,
          title: "REUBEN & GIANA",
          subtitle: "Digital Invitation Demo",
          host: "Reuben Msaki",
          guestOfHonor: "GIANA MSAKI",
          date: "Alhamisi, Desemba 25, 2026",
          time: "Saa 12:00 Jioni",
          location: "Dar es Salaam",
          locationMap: "",
          churchLocation: "Kanisani / Nyumbani",
          receptionLocation: "Ukumbi wa Sherehe",
          rsvpPhone: "0784000082",
          mainBodyText: "Familia ya Reuben Msaki kwa unyenyekevu na furaha kubwa inakualika kwenye sherehe ya ndoa ya mpendwa wetu GIANA MSAKI...",
          dressCode: "Kila mtu avae upendavyo",
          imageUrl: "https://i.postimg.cc/DwrC0Vyw/romeventimg1.jpg",
          classicImageUrl: "https://picsum.photos/seed/flowers/400/225",
          adminEmail: currentUser?.email || "",
          relationship: "ndoa ya",
          dressCodeColors: [{ name: "GOLD", color: "#d4af37" }],
          dressCodeColor: "#d4af37",
          defaultGuestName: "Mgeni Mualikwa",
          staffMembers: [],
          templateId: 'digital',
          status: 'active'
        };
        setEventData(initialData);
        eventService.updateEvent(initialData);
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeGuests();
      unsubscribeOrders();
      unsubscribeEvent();
    };
  }, [eventId, currentUser?.email]);

  const handleUpdateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventData) return;
    setIsSavingEvent(true);
    try {
      await eventService.updateEvent(eventData);
      alert('Taarifa zimehifadhiwa kikamilifu!');
    } catch (err) {
      console.error(err);
      alert('Imeshindwa kuhifadhi taarifa.');
    } finally {
      setIsSavingEvent(false);
    }
  };

  const generateAIText = async () => {
    if (!eventData?.host || !eventData?.guestOfHonor) {
      alert("Tafadhali jaza Jina la Mwenyeji na Mhusika kwanza.");
      return;
    }

    setIsGeneratingAI(true);
    try {
      // @ts-ignore
      const apiKey = process.env.GEMINI_API_KEY || (import.meta as any).env.VITE_GEMINI_API_KEY;
      const genAI = new GoogleGenAI({ apiKey: apiKey as string });
      // @ts-ignore
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const prompt = `Write a formal, respectful, and heartwarming wedding/event invitation main message in SWAHILI for a Tanzanian celebration.
      Context: 
      Host: Family of ${eventData.host}
      Relationship: ${eventData.relationship}
      Person of Honor: ${eventData.guestOfHonor}
      Location: ${eventData.churchLocation || eventData.location} and ${eventData.receptionLocation}
      
      Requirements:
      - Tone: Elegant, formal, and welcoming.
      - Structure: 1-2 powerful paragraphs.
      - Style: Classic Tanzanian invitation style.
      - Use Sentence Case (not all caps).
      - Make sure the length is appropriate (around 40-70 words).
      - Do not include date/time placeholders if not needed, focus on the invitation sentiment.
      
      Return ONLY the message text.`;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      setEventData({ ...eventData, mainBodyText: text.trim() });
    } catch (err) {
      console.error(err);
      alert("Imeshindwa kutumia AI kwa sasa. Tafadhali jaribu tena.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const suggestColorName = async (colorHex: string, index: number) => {
    if (!eventData) return;
    setLoadingColorIdx(index);
    try {
      // @ts-ignore
      const genAI = new GoogleGenAI(process.env.GEMINI_API_KEY as string);
      // @ts-ignore
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `Unaitaje rangi hii kwa Kiswahili (majina ya mavazi/dress code)? Color Hex: ${colorHex}. Toa neno moja tu la rangi kwa herufi kubwa. Mfano: DHAHABU, NYEKUNDU, KIJANI.`;
      const result = await model.generateContent(prompt);
      const name = result.response.text().trim().replace(/[^A-Z]/g, '');
      
      const newColors = [...(eventData.dressCodeColors || [])];
      newColors[index] = { name: name, color: colorHex };
      setEventData({ ...eventData, dressCodeColors: newColors });
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingColorIdx(null);
    }
  };

  const handleDownloadWhatsappCsv = () => {
    if (!eventData) return;
    const data = guests.map(g => ({
      Name: g.name,
      Phone: g.phone?.startsWith('0') ? '255' + g.phone.substring(1) : g.phone,
      Message: `Habari ${g.title} ${g.name},\n\nFamilia ya ${eventData.host} inakualika kwenye ${eventData.relationship} ya ${eventData.guestOfHonor}.\n\nFungua mwaliko wako hapa kumuona mhusika:\n${window.location.origin}/?gid=${g.id}`

    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "WhatsAppBulk");
    XLSX.writeFile(wb, `WA_Bulk_${eventData.guestOfHonor.replace(/\s+/g, '_')}.xlsx`);
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        if (data.length > 0) {
          await guestService.uploadGuests(eventId, data);
          alert(`Wageni ${data.length} wamewekwa kikamilifu!`);
        }
      } catch (err) {
        console.error(err);
        alert("Imeshindwa kupakia faili. Hakikisha Excel yako ina safu (columns) za: Name, Phone, Title, Type");
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGuest.name) return;
    try {
      await guestService.addSingleGuest(eventId, newGuest);
      setIsAddGuestOpen(false);
      setNewGuest({ name: '', title: 'Ndugu', type: 'Single', phone: '' });
    } catch (err) {
      console.error(err);
      alert("Imeshindwa kuongeza mgeni.");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    onExit();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-white z-[100] flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto" />
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Inapakia Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-white z-[100] flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={onExit} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X size={24} className="text-gray-400" />
          </button>
          <div className="flex flex-col">
            <h2 className="text-lg font-bold text-gray-800 uppercase tracking-tight text-left">ROM DIGITAL ADMIN</h2>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{eventData?.guestOfHonor} Project</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex flex-col items-end mr-2">
            <span className="text-[10px] font-bold text-gray-500">{currentUser?.email}</span>
            <span className="text-[8px] font-bold text-green-500 uppercase tracking-widest">Administrator</span>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors"
            title="Siku nje"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>

      {/* Tabs / Navigation */}
      <div className="flex border-b border-gray-100 px-6 overflow-x-auto no-scrollbar">
        {[
          { id: 'guests', label: 'Wageni', icon: Users },
          { id: 'orders', label: 'Orders', icon: Download },
          { id: 'edit', label: 'Uhariri', icon: Edit3 },
          { id: 'bash', label: 'Bash', icon: Send },
          { id: 'scan', label: 'Gate Scan', icon: Scan },
          { id: 'upload', label: 'Upload', icon: Upload },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 flex flex-col items-center py-3 px-6 gap-1 border-b-2 transition-all min-w-[80px] ${
              activeTab === tab.id 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            <tab.icon size={18} />
            <span className="text-[10px] font-bold uppercase">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
        <div className="max-w-7xl mx-auto">
          
          {activeTab === 'guests' && (
            <div className="space-y-6">
               <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Tafuta mgeni..." 
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-100 rounded-2xl text-sm shadow-sm focus:ring-2 focus:ring-blue-500 transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                  <button 
                    onClick={() => setIsAddGuestOpen(true)}
                    className="flex-1 md:flex-none bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
                  >
                    <Plus size={16} />
                    Sajili Mgeni
                  </button>
                  
                  <label className="flex-1 md:flex-none bg-emerald-600 text-white px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer hover:bg-emerald-700 transition-all">
                    <Upload size={16} />
                    Import Excel
                    <input 
                      type="file" 
                      className="hidden" 
                      accept=".xlsx, .xls, .csv"
                      onChange={handleImportExcel}
                    />
                  </label>

                  <div className="bg-gray-100 text-gray-600 px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                    <Users size={16} />
                    Wageni: {guests.length}
                  </div>
                </div>
              </div>

              {isAddGuestOpen && (
                <div className="bg-white p-6 rounded-3xl border-2 border-blue-500 shadow-xl space-y-4 text-left animate-in fade-in slide-in-from-top-4 duration-300">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    <Plus className="text-blue-600" size={20} />
                    Sajili Mgeni Mpya
                  </h3>
                  <form onSubmit={handleAddGuest} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-gray-400 uppercase">Cheo (Title)</label>
                      <select 
                        value={newGuest.title}
                        onChange={(e) => setNewGuest({...newGuest, title: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                      >
                        <option value="Ndugu">Ndugu</option>
                        <option value="Mr.">Mr.</option>
                        <option value="Mrs.">Mrs.</option>
                        <option value="Mr. & Mrs.">Mr. & Mrs.</option>
                        <option value="Dr.">Dr.</option>
                        <option value="Hon.">Hon.</option>
                        <option value="MGENI">MGENI</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-gray-400 uppercase">Jina la Mgeni</label>
                      <input 
                        type="text" 
                        placeholder="e.g. John Doe" 
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
                        value={newGuest.name}
                        onChange={(e) => setNewGuest({...newGuest, name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-gray-400 uppercase">Namba ya Simu (WhatsApp)</label>
                      <input 
                        type="tel" 
                        placeholder="e.g. 0784000000" 
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
                        value={newGuest.phone}
                        onChange={(e) => setNewGuest({...newGuest, phone: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-gray-400 uppercase">Kadi (Single/Double)</label>
                      <select 
                        value={newGuest.type}
                        onChange={(e) => setNewGuest({...newGuest, type: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                      >
                        <option value="Single">Kadi ya Mtu Mmoja (Single)</option>
                        <option value="Double">Kadi ya Watu Wawili (Double)</option>
                        <option value="Family">Kadi ya Familia (Family)</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        type="submit"
                        className="flex-1 bg-blue-600 text-white py-2 rounded-xl font-bold text-[10px] uppercase tracking-widest shadow-lg shadow-blue-500/20"
                      >
                        HIFADHI
                      </button>
                      <button 
                        type="button"
                        onClick={() => setIsAddGuestOpen(false)}
                        className="px-4 py-2 bg-gray-100 text-gray-400 rounded-xl hover:bg-gray-200"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
                {guests.filter(g => g.name.toLowerCase().includes(searchTerm.toLowerCase())).map((guest) => (
                  <div key={guest.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col gap-3 group relative overflow-hidden">
                    <div className={`absolute top-0 right-0 px-3 py-1 text-[8px] font-bold uppercase tracking-widest rounded-bl-xl ${guest.rsvpStatus === 'attending' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                      {guest.rsvpStatus === 'attending' ? 'Nimethibitisha' : 'Bado'}
                    </div>
                    
                    <div className="flex gap-4 text-left">
                      <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-blue-600 font-bold text-xl uppercase border border-gray-100">
                        {guest.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-[10px] text-pink-400 font-bold uppercase tracking-widest">{guest.title || 'MGENI'}</p>
                          <span className="text-[8px] bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-tighter">
                            {guest.type || 'Single'}
                          </span>
                        </div>
                        <h4 className="font-bold text-gray-800 text-sm truncate">{guest.name}</h4>
                        <p className="text-[10px] text-gray-400 font-mono">{guest.phone}</p>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-auto border-t border-gray-50 pt-3 flex-wrap">
                      <button 
                         onClick={() => {
                           const url = `${window.location.origin}/?gid=${guest.id}`;
                           navigator.clipboard.writeText(url);
                           alert('Link ya mwaliko imekopiwa!');
                         }}
                         className="flex-1 py-2 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all min-w-[80px]"
                      >
                        Copy Link
                      </button>
                      <button 
                        onClick={() => {
                          const url = `${window.location.origin}/?gid=${guest.id}`;
                          window.open(url, '_blank');
                        }}
                        className="flex-1 py-1.5 bg-gray-50 text-gray-600 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-gray-200 transition-all min-w-[80px]"
                      >
                        Preview
                      </button>
                      <button 
                        onClick={() => {
                          const url = `${window.location.origin}/?gid=${guest.id}`;
                          const text = `Habari ${guest.title} ${guest.name},\n\nFamilia ya ${eventData?.host} inakualika kwenye ${eventData?.relationship} ya ${eventData?.guestOfHonor}.\n\nFungua mwaliko wako hapa kumuona mhusika:\n${url}`;
                          window.open(`https://wa.me/${guest.phone?.startsWith('0') ? '255' + guest.phone.substring(1) : guest.phone}?text=${encodeURIComponent(text)}`, '_blank');
                        }}
                        className="flex-1 py-1.5 bg-green-50 text-green-600 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-green-600 hover:text-white transition-all min-w-[80px]"
                      >
                        WhatsApp
                      </button>
                      <button 
                        onClick={async () => {
                          if (confirm(`Je unitaka kumfuta ${guest.name}?`)) {
                            await guestService.deleteGuest(eventId, guest.id);
                          }
                        }}
                        className="p-2 bg-gray-50 text-gray-300 rounded-lg hover:bg-red-50 hover:text-red-500 transition-all shrink-0"
                        title="Futa Mgeni"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'edit' && (
            <div className="flex flex-col lg:flex-row gap-6 pb-20 items-start">
              <div className="flex-1 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm overflow-hidden text-left">
                <h3 className="font-bold text-gray-800 mb-2">Taarifa za Sherehe (Card Setup)</h3>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-6 border-b pb-2">Jaza details za mteja aliyelipia hapa</p>
                
                {eventData ? (
                  <form onSubmit={handleUpdateEvent} className="space-y-6">
                    {/* Status Toggle */}
                    <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex items-center justify-between mb-2">
                       <div className="flex flex-col text-left">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Hali ya Mwaliko (Invitation Status)</p>
                          <p className="text-xs font-bold text-gray-700">{eventData.status === 'expired' ? 'Link ZIMEISHA (Wageni hawawezi kuona)' : 'Link ZIPO ACTIVE (Wageni wanaona)'}</p>
                       </div>
                       <button 
                         type="button"
                         onClick={() => setEventData({ ...eventData, status: eventData.status === 'expired' ? 'active' : 'expired' })}
                         className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${eventData.status === 'expired' ? 'bg-red-100 text-red-600 border border-red-200' : 'bg-green-100 text-green-600 border border-green-200'}`}
                       >
                         {eventData.status === 'expired' ? 'ACTIVATE' : 'EXPIRE'}
                       </button>
                    </div>

                    {/* Section 1: Mwenyeji na Tukio */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Layout className="text-blue-600" size={18} />
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-tight">1. Mwenyeji na Tukio</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase">Subtitle / Slogan</label>
                          <input 
                            type="text"
                            value={eventData.subtitle}
                            onChange={(e) => setEventData({...eventData, subtitle: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm"
                            placeholder="E.g. UPENDO NA FURAHA"
                          />
                        </div>
                         <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase">Mhusika wa Tukio (Host / Inviter)</label>
                          <input 
                            type="text"
                            value={eventData.host}
                            onChange={(e) => setEventData({...eventData, host: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm"
                            placeholder="E.g. FAMILIA YA BW & BI WIKISO"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <div className="flex justify-between items-center mb-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase">Ujumbe wa Mwaliko (Invitation Text)</label>
                            <button type="button" onClick={generateAIText} className="text-[9px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded flex items-center gap-1 hover:bg-blue-100 transition-colors">
                              <Wand2 size={10} />
                              AI GENERATE
                            </button>
                          </div>
                          <textarea 
                            value={eventData.mainBodyText || ''}
                            onChange={(e) => setEventData({...eventData, mainBodyText: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm min-h-[80px] resize-none italic font-serif"
                            placeholder="E.g. Inayo furaha na heshima kukualika..."
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] font-bold text-gray-400 uppercase text-blue-500">Kwenye sherehe ya... (Relationship Text)</label>
                          <input 
                            type="text"
                            value={eventData.relationship}
                            onChange={(e) => setEventData({...eventData, relationship: e.target.value})}
                            className="w-full px-4 py-3 bg-blue-50 border border-blue-100 rounded-xl text-sm"
                            placeholder="E.g. ndoa ya / send-off ya / ubatizo wa..."
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Mhusika Mkuu */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Heart className="text-pink-600" size={18} />
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-tight">2. Shujaa wa Sherehe</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase">Jina la Sherehe (Title)</label>
                          <input 
                            type="text"
                            value={eventData.title}
                            onChange={(e) => setEventData({...eventData, title: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm"
                            placeholder="E.g. SEND-OFF PARTY"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase text-pink-600">Jina la Shujaa wa siku (Hero Name)</label>
                          <input 
                            type="text"
                            value={eventData.guestOfHonor}
                            onChange={(e) => setEventData({...eventData, guestOfHonor: e.target.value})}
                            className="w-full px-4 py-3 bg-pink-50 border border-pink-100 rounded-xl text-sm font-bold"
                            placeholder="E.g. MARIA WIKISO"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 3: Ratiba na Mahali */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="text-green-600" size={18} />
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-tight">3. Lini na Wapi?</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase">Tarehe</label>
                          <input 
                            type="text"
                            value={eventData.date}
                            onChange={(e) => setEventData({...eventData, date: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm"
                            placeholder="E.g. JUMAMOSI, 16 MEI 2026"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase">Muda (Reception)</label>
                          <input 
                            type="text"
                            value={eventData.time}
                            onChange={(e) => setEventData({...eventData, time: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm"
                            placeholder="E.g. Saa 12:00 Jioni"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase">Namba ya RSVP</label>
                          <input 
                            type="tel"
                            value={eventData.rsvpPhone || ''}
                            onChange={(e) => setEventData({...eventData, rsvpPhone: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm"
                            placeholder="E.g. 0655 XXX XXX"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] font-bold text-gray-400 uppercase">Ukumbi wa Sherehe (Reception)</label>
                          <input 
                            type="text"
                            value={eventData.receptionLocation || ''}
                            onChange={(e) => setEventData({...eventData, receptionLocation: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm"
                            placeholder="E.g. Mlimani City Hall"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase text-gray-300 italic">Ibadada (Optional)</label>
                          <input 
                            type="text"
                            value={eventData.churchLocation || ''}
                            onChange={(e) => setEventData({...eventData, churchLocation: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50/50 border border-gray-100 rounded-xl text-sm"
                            placeholder="E.g. Kanisa la KKKT..."
                          />
                        </div>
                        <div className="md:col-span-3 space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase">Google Maps Link</label>
                          <input 
                            type="text"
                            value={eventData.locationMap}
                            onChange={(e) => setEventData({...eventData, locationMap: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm"
                            placeholder="https://maps.google.com/..."
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 4: Muonekano na Picha */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 mb-2">
                        <ImageIcon className="text-purple-600" size={18} />
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-tight">4. Picha, Rangi na Dress Code</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {/* Card Type Logic remains, just better styled */}
                        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 border-b pb-6">
                           <div className="space-y-2">
                              <label className="text-[10px] font-bold text-gray-400 uppercase">Aina ya Kadi (Layout)</label>
                              <div className="grid grid-cols-2 gap-2">
                                <button type="button" onClick={() => setEventData({...eventData, templateId: 'digital'})} className={`p-3 rounded-xl border-2 text-[10px] uppercase font-bold tracking-widest transition-all ${eventData.templateId === 'digital' ? 'border-purple-500 bg-purple-50 text-purple-600' : 'border-gray-100 text-gray-400'}`}>Digital</button>
                                <button type="button" onClick={() => setEventData({...eventData, templateId: 'classic'})} className={`p-3 rounded-xl border-2 text-[10px] uppercase font-bold tracking-widest transition-all ${eventData.templateId === 'classic' ? 'border-purple-500 bg-purple-50 text-purple-600' : 'border-gray-100 text-gray-400'}`}>Classic</button>
                              </div>
                           </div>
                           <div className="space-y-2">
                              <label className="text-[10px] font-bold text-gray-400 uppercase">Picha Makuu (URL)</label>
                              <input 
                                type="text"
                                value={eventData.templateId === 'digital' ? eventData.imageUrl : eventData.classicImageUrl}
                                onChange={(e) => setEventData({...eventData, [eventData.templateId === 'digital' ? 'imageUrl' : 'classicImageUrl']: e.target.value})}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm"
                                placeholder="Link ya picha"
                              />
                           </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase">Maelezo Dress Code</label>
                          <input 
                            type="text"
                            value={eventData.dressCode || ''}
                            onChange={(e) => setEventData({...eventData, dressCode: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm"
                            placeholder="E.g. BLACK & GOLD"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase">Accent Color (Theme)</label>
                          <div className="flex gap-2">
                            <input 
                              type="color"
                              value={eventData.dressCodeColor || '#2563eb'}
                              onChange={(e) => setEventData({...eventData, dressCodeColor: e.target.value})}
                              className="w-12 h-12 rounded-xl border-none p-0 overflow-hidden cursor-pointer"
                            />
                            <input 
                              type="text"
                              value={eventData.dressCodeColor || '#2563eb'}
                              onChange={(e) => setEventData({...eventData, dressCodeColor: e.target.value})}
                              className="flex-1 px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-mono uppercase"
                            />
                          </div>
                        </div>

                        <div className="md:col-span-2 bg-purple-50/30 p-4 rounded-xl space-y-4">
                          <label className="text-[10px] font-bold text-purple-400 uppercase tracking-widest block border-b border-purple-100 pb-2">Swatches (Up to 3 colors)</label>
                          <div className="grid grid-cols-3 gap-2">
                            {[0, 1, 2].map((idx) => (
                              <div key={idx} className="flex flex-col gap-1">
                                <input 
                                  type="color" 
                                  value={eventData.dressCodeColors?.[idx]?.color || "#ffffff"}
                                  onChange={(e) => {
                                    const newColors = [...(eventData.dressCodeColors || [])];
                                    newColors[idx] = { name: newColors[idx]?.name || "", color: e.target.value };
                                    setEventData({ ...eventData, dressCodeColors: newColors });
                                  }}
                                  className="w-full h-8 rounded-lg overflow-hidden border-none p-0 cursor-pointer"
                                />
                                <input 
                                  type="text"
                                  value={eventData.dressCodeColors?.[idx]?.name || ""}
                                  placeholder="Name"
                                  onFocus={() => suggestColorName(eventData.dressCodeColors?.[idx]?.color || "#ffffff", idx)}
                                  onChange={(e) => {
                                    const newColors = [...(eventData.dressCodeColors || [])];
                                    newColors[idx] = { color: newColors[idx]?.color || "#ffffff", name: e.target.value };
                                    setEventData({ ...eventData, dressCodeColors: newColors });
                                  }}
                                  className="w-full px-2 py-1 bg-white border border-gray-100 rounded-lg text-[9px] uppercase font-bold"
                                />
                              </div>
                            ))}
                          </div>
                        </div>


                      </div>
                    </div>

                    <button 
                      type="submit"
                      disabled={isSavingEvent}
                      className="w-full py-5 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98]"
                    >
                      {isSavingEvent ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                      HIFADHI TAARIFA ZA KADI
                    </button>
                  </form>
                ) : (
                  <div className="p-8 text-center text-gray-400">Loading details...</div>
                )}
              </div>

              {/* Sticky Preview */}
              {eventData && (
                <div className="hidden lg:flex w-[400px] flex-col flex-shrink-0 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm relative h-[88vh] sticky top-6">
                  <h3 className="font-bold text-gray-800 mb-4 flex items-center justify-between">
                    Live Preview
                    <span className="text-[10px] text-green-500 bg-green-50 px-2 py-1 rounded font-bold uppercase tracking-widest animate-pulse">Auto-update</span>
                  </h3>
                  <div className="w-full flex-1 bg-gray-50 rounded-xl overflow-hidden border border-gray-200 relative">
                    <iframe 
                      src={`/?view=1&open=1&t=${encodeURIComponent(eventData.title || "")}&st=${encodeURIComponent(eventData.subtitle || "")}&h=${encodeURIComponent(eventData.host || "")}&rel=${encodeURIComponent(eventData.relationship || "")}&gh=${encodeURIComponent(eventData.guestOfHonor || "")}&d=${encodeURIComponent(eventData.date || "")}&tm=${encodeURIComponent(eventData.time || "")}&tid=${encodeURIComponent(eventData.templateId || "digital")}&img=${encodeURIComponent(eventData.imageUrl || "")}&cimg=${encodeURIComponent(eventData.classicImageUrl || "")}&cloc=${encodeURIComponent(eventData.churchLocation || "")}&rloc=${encodeURIComponent(eventData.receptionLocation || "")}&rp=${encodeURIComponent(eventData.rsvpPhone || "")}&msg=${encodeURIComponent(eventData.mainBodyText || "")}&dc_txt=${encodeURIComponent(eventData.dressCode || "")}`}
                      title="Preview"
                      className="w-full h-full border-none pointer-events-auto"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'bash' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4 text-left">
                <div className="flex items-center gap-3 mb-2">
                  <Send className="text-green-600" size={24} />
                  <h3 className="font-bold text-gray-800">WhatsApp Bulk Sender</h3>
                </div>
                <button 
                  onClick={handleDownloadWhatsappCsv}
                  className="w-full py-4 bg-green-600 text-white rounded-xl font-bold flex items-center justify-center gap-2"
                >
                  <FileSpreadsheet size={18} />
                  PAKUA CSV YA WHATSAPP API
                </button>
              </div>
            </div>
          )}

          {activeTab === 'scan' && (
            <div className="max-w-md mx-auto bg-white p-8 rounded-3xl border border-gray-100 shadow-xl text-center space-y-6">
              <Scan className="mx-auto text-blue-600" size={48} />
              <h3 className="text-xl font-bold text-gray-800">Gate Access Control</h3>
              <div className="aspect-square bg-gray-900 rounded-2xl flex items-center justify-center border-4 border-white shadow-2xl relative overflow-hidden">
                <QrCode className="text-white/20 w-32 h-32" />
                <div className="absolute inset-x-0 h-0.5 bg-blue-400 animate-scan-line top-1/2 -translate-y-1/2 w-full" />
              </div>
              <p className="text-sm text-gray-400">Scanning engine v1.0 active.</p>
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="max-w-3xl mx-auto bg-white p-8 rounded-3xl border border-gray-100 shadow-sm text-center space-y-6">
              <Upload className="mx-auto text-blue-600" size={48} />
              <h3 className="text-xl font-bold text-gray-800">Bulk Guest Upload</h3>
              <div className="border-2 border-dashed border-gray-100 rounded-3xl p-10 bg-gray-50/50 hover:bg-blue-50/20 cursor-pointer">
                <input type="file" className="hidden" id="excel-upload" accept=".xlsx, .xls, .csv" />
                <label htmlFor="excel-upload" className="cursor-pointer flex flex-col items-center">
                  <Upload size={32} className="text-gray-300 mb-2" />
                  <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Select Excel File</span>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="bg-white border-t border-gray-100 py-3 px-6 text-center">
        <p className="text-[8px] font-bold text-gray-300 uppercase tracking-[0.2em]">ROM DIGITAL SOLUTION SYSTEM • VERSON 2.0 • 2026</p>
      </div>
    </div>
  );
}
