import { motion, AnimatePresence } from "motion/react";
import React, { useState, useEffect, useRef } from "react";
import { Mail, MapPin, Calendar, Clock, Share2, Check, Copy, Heart, Send, MessageCircle, Settings, UserCheck, Eye, ShoppingCart, Scan, Wand2, Navigation } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { GoogleGenAI } from "@google/genai";
import { auth, googleProvider } from "./lib/firebase";
import { signInWithPopup, onAuthStateChanged } from "firebase/auth";
import { guestService, Guest } from "./services/guestService";
import { orderService } from "./services/orderService";
import { eventService, EventDetails } from "./services/eventService";
import { RSVPSection } from "./components/RSVPSection";
import AdminPanel from "./components/AdminPanel";

const ClassicCard = ({ eventDetails, guestId, currentGuestData }: { eventDetails: any, guestId: string | null, currentGuestData: any }) => {
  const bgImage = eventDetails.classicImageUrl || eventDetails.imageUrl || 'https://i.postimg.cc/PqrZvzCR/TEMP4.png';
  
  return (
    <motion.div
      key="classic-card"
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="w-full max-w-2xl bg-white shadow-2xl md:rounded-lg overflow-hidden relative z-10 min-h-[80vh] flex flex-col items-center justify-center p-12 text-center mx-auto bg-cover bg-center"
      style={{ backgroundImage: `url('${bgImage}')` }}
    >
      <div className="relative z-10 w-full max-w-lg space-y-8 bg-white/90 backdrop-blur-sm rounded-xl p-12 shadow-xl border border-white/50">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-widest text-blue-600 font-bold">Mwaliko Rasmi</p>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-gray-900 uppercase tracking-tight">{eventDetails.title}</h1>
          <p className="font-cursive text-2xl text-pink-500">{eventDetails.subtitle}</p>
        </div>

        <div className="space-y-6 pt-4">
          <div className="space-y-1">
             <p className="text-xs text-gray-500 uppercase tracking-widest">Familia ya</p>
             <h2 className="font-serif text-xl font-bold text-gray-800 uppercase">{eventDetails.host}</h2>
          </div>
          <div className="py-2">
            <p className="text-gray-700 text-sm italic font-serif opacity-80 leading-relaxed px-4">
              {eventDetails.mainBodyText || "Inayo furaha na heshima kukualika/kuwaalika kwenye sherehe ya mpendwa"}
            </p>
          </div>
           <h1 className="font-serif text-3xl md:text-4xl text-blue-900 py-2 font-bold uppercase tracking-tight">{eventDetails.guestOfHonor}</h1>
        </div>

        <div className="space-y-6 text-gray-800 font-classic text-sm pt-4">
          <div className="flex flex-col items-center gap-1">
            <Calendar size={18} className="text-blue-500 mb-1" />
            <p className="font-bold text-lg">{eventDetails.date}</p>
            <p className="text-gray-500">{eventDetails.time}</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <MapPin size={18} className="text-blue-500 mb-1" />
            <p className="font-bold">{eventDetails.receptionLocation || eventDetails.location}</p>
            {eventDetails.churchLocation && (
              <p className="text-xs text-gray-500 italic">KANISA: {eventDetails.churchLocation}</p>
            )}
            {eventDetails.locationMap && (
              <a 
                href={eventDetails.locationMap} 
                target="_blank" 
                rel="noreferrer"
                className="mt-2 text-[10px] text-blue-600 font-bold uppercase tracking-widest hover:underline flex items-center gap-1"
              >
                <MapPin size={10} />
                Open in Google Maps
              </a>
            )}
          </div>
        </div>

        <div className="pt-8 space-y-4">
          {eventDetails.dressCode && (
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Dress Code: <span className="text-gray-800">{eventDetails.dressCode}</span></p>
          )}
        </div>

        <div className="pt-8 border-t border-gray-100">
           <p className="font-script text-4xl text-blue-800 mb-8">Asante sana</p>
           <RSVPSection 
             eventId={eventDetails.id}
             guestId={guestId || undefined}
             guestName={""}
             rsvpPhone={eventDetails.rsvpPhone}
             isDemo={!guestId}
           />
        </div>

        {/* QR Code Section - Gate Check-in for Classic Template */}
        {(guestId || currentGuestData) && (
          <div className="pt-12 border-t border-gray-100 mt-12 bg-gray-50/30 rounded-3xl p-6">
            <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-6">Gate Check-in QR</p>
            <div className="flex flex-col items-center bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
              <QRCodeCanvas 
                value={guestId || ""} 
                size={160}
                level="H"
                includeMargin={true}
                className="rounded-xl border-4 border-white"
              />
              <p className="text-[10px] text-gray-400 mt-4 font-bold uppercase tracking-widest">Onyesha QR mlangoni</p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

const DigitalCard = ({ eventDetails, cardImage, guestId, activeEventId, currentGuestData }: any) => (
  <motion.div
    key="digital-card"
    initial={{ scale: 0.8, opacity: 0, y: 100 }}
    animate={{ scale: 1, opacity: 1, y: 0 }}
    className="w-full max-w-4xl bg-white shadow-2xl md:rounded-2xl overflow-hidden relative z-10 border border-gray-100 flex flex-col md:flex-row min-h-[80vh] md:min-h-0"
  >
    <div className="md:w-1/2 relative h-[40vh] md:h-auto bg-gray-100">
      <img 
        src={cardImage} 
        alt="Invitation" 
        className="w-full h-full object-cover"
        referrerPolicy="no-referrer"
      />
    </div>

    <div className="md:w-1/2 p-12 text-center bg-white flex flex-col justify-center relative">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="space-y-6"
      >
        <div className="space-y-2">
          <p className="text-[10px] uppercase tracking-[0.4em] text-blue-600 font-bold mb-2">Mwaliko Wa Sherehe</p>
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-gray-900 mb-1">{eventDetails.title}</h1>
          <p className="font-cursive text-2xl text-pink-500">{eventDetails.subtitle}</p>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
             <p className="text-[10px] text-gray-400 uppercase tracking-widest">Familia ya</p>
             <h2 className="font-serif text-xl font-bold text-gray-800 uppercase">{eventDetails.host}</h2>
          </div>
          <p className="text-gray-700 leading-relaxed text-sm italic font-serif">
            {eventDetails.mainBodyText || `Inayo furaha na heshima kukualika kwenye sherehe ya ${eventDetails.relationship} mpendwa`}
          </p>
          <h2 className="font-serif text-3xl md:text-4xl text-blue-900 font-bold uppercase tracking-tight">
            {eventDetails.guestOfHonor}
          </h2>
        </div>

        <div className="space-y-4 text-left max-w-[240px] mx-auto py-6 border-y border-gray-50 mt-6">
          <div className="flex items-center gap-4">
            <Calendar size={18} className="text-blue-500" />
            <div>
              <p className="text-[10px] uppercase text-gray-400 font-bold">TAREHE</p>
              <p className="text-sm font-bold text-gray-800">{eventDetails.date}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Clock size={18} className="text-blue-500" />
            <div>
              <p className="text-[10px] uppercase text-gray-400 font-bold">Muda wa Tukio</p>
              <p className="text-sm font-bold text-gray-800">{eventDetails.time}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <MapPin size={18} className="text-blue-500" />
            <div>
              <p className="text-[10px] uppercase text-gray-400 font-bold">Mahali pa Tukio</p>
              <p className="text-sm font-bold text-gray-800 leading-tight">{eventDetails.receptionLocation || eventDetails.location}</p>
              {eventDetails.churchLocation && (
                <p className="text-[10px] text-gray-500 italic mt-0.5">KANISA: {eventDetails.churchLocation}</p>
              )}
              {eventDetails.locationMap && (
                <a 
                  href={eventDetails.locationMap} 
                  target="_blank" 
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-[10px] text-blue-600 font-bold uppercase tracking-widest hover:underline"
                >
                  <MapPin size={10} />
                  Fungua Ramani
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6">
          <p className="font-script text-3xl text-blue-800 mb-6">Asante sana</p>
          <RSVPSection 
            eventId={activeEventId}
            guestId={guestId || undefined}
            guestName={""}
            rsvpPhone={eventDetails.rsvpPhone}
            isDemo={!guestId}
          />
        </div>

        {/* QR Code Section - Gate Check-in */}
        {(guestId || currentGuestData) && (
          <div className="pt-14 border-t border-gray-50 flex flex-col items-center">
            <div className="bg-gray-50 p-8 rounded-[2.5rem] border border-gray-100 shadow-inner">
              <p className="text-[10px] uppercase tracking-[0.3em] text-gray-400 font-bold mb-8">Gate Check-in QR</p>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <QRCodeCanvas 
                  value={guestId || ""} 
                  size={180}
                  level="H"
                  includeMargin={true}
                  className="rounded-2xl"
                />
              </div>
              <p className="text-[10px] text-gray-400 mt-6 font-bold uppercase tracking-widest">Onyesha QR mlangoni</p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  </motion.div>
);

export default function App() {
  // ROM MEDIA - Wedding Invitation System 2026
  const [activeEventId, setActiveEventId] = useState("wedding-godson-maria");
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isStaffAuth, setIsStaffAuth] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentGuestData, setCurrentGuestData] = useState<Guest | null>(null);
  const [guestId, setGuestId] = useState<string | null>(null);
  const isDemo = !guestId;

  // CONFIGURATION
  const CUSTOM_DOMAIN: string = ""; 

  const [isOpen, setIsOpen] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestTitle, setGuestTitle] = useState("");
  const [guestType, setGuestType] = useState(""); 
  const [cardImage, setCardImage] = useState("https://i.postimg.cc/DwrC0Vyw/romeventimg1.jpg");
  const [showGenerator, setShowGenerator] = useState(false);
  const [inputName, setInputName] = useState("Mgeni Mualikwa");
  const [inputTitle, setInputTitle] = useState("Ndugu");
  const [inputGuestType, setInputGuestType] = useState("Single");
  const [guestPhone, setGuestPhone] = useState("");
  const [inputImage, setInputImage] = useState("");
  const [copied, setCopied] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const [showRsvpStatus, setShowRsvpStatus] = useState(false);

  // Event Details State
  const [eventDetails, setEventDetails] = useState({
    title: "Mwaliko Wa Harusi",
    subtitle: "Godson & Maria",
    host: "Familia ya Bwana & Bibi Wikiso",
    guestOfHonor: "GODSON & MARIA",
    date: "Jumamosi, Aprili 16, 2026",
    time: "Saa 12:00 Jioni - 5:00 Usiku",
    location: "Mlimani City Hall, Dar es Salaam",
    mapUrl: "",
    rsvpPhone: "0713310721",
    dressCode: "ELEGANT",
    dressCodeColor: "#2563eb",
    dressCodeColors: [
      { name: "NAVY BLUE", color: "#1e3a8a" },
      { name: "SILVER", color: "#e5e7eb" }
    ],
    relationship: "ndoa ya",
    staffMembers: [] as { name: string, pin: string }[],
    templateId: 'digital' as 'digital' | 'classic',
    status: 'active'
  });

  // Auto-save to localStorage whenever eventDetails changes
  useEffect(() => {
    if (!isViewMode) {
      localStorage.setItem("rom_media_event_details", JSON.stringify(eventDetails));
    }
  }, [eventDetails, isViewMode]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const to = params.get("to");
    const gt = params.get("gt");
    const gtype = params.get("gtype");
    const img = params.get("img");
    const view = params.get("view");
    const open = params.get("open");
    
    if (view === "1") setIsViewMode(true);
    if (open === "1") setIsOpen(true);
    
    const eid = params.get("eid");
    if (eid) setActiveEventId(eid);
    
    // Load all details from URL if they exist
    const updates: any = {};
    if (params.get("t")) updates.title = decodeURIComponent(params.get("t")!);
    if (params.get("st")) updates.subtitle = decodeURIComponent(params.get("st")!);
    if (params.get("h")) updates.host = decodeURIComponent(params.get("h")!);
    if (params.get("rel")) updates.relationship = decodeURIComponent(params.get("rel")!);
    if (params.get("gh")) updates.guestOfHonor = decodeURIComponent(params.get("gh")!);
    if (params.get("d")) updates.date = decodeURIComponent(params.get("d")!);
    if (params.get("tm")) updates.time = decodeURIComponent(params.get("tm")!);
    if (params.get("l")) updates.location = decodeURIComponent(params.get("l")!);
    if (params.get("mu")) updates.mapUrl = decodeURIComponent(params.get("mu")!);
    if (params.get("rp")) updates.rsvpPhone = decodeURIComponent(params.get("rp")!);
    if (params.get("dc")) updates.dressCode = decodeURIComponent(params.get("dc")!);
    if (params.get("dcd")) updates.dressCodeDetails = decodeURIComponent(params.get("dcd")!);
    if (params.get("dcc")) updates.dressCodeColor = decodeURIComponent(params.get("dcc")!);
    if (params.get("tid")) updates.templateId = decodeURIComponent(params.get("tid")!);
    if (params.get("img")) updates.imageUrl = decodeURIComponent(params.get("img")!);
    if (params.get("cimg")) updates.classicImageUrl = decodeURIComponent(params.get("cimg")!);
    if (params.get("cloc")) updates.churchLocation = decodeURIComponent(params.get("cloc")!);
    if (params.get("rloc")) updates.receptionLocation = decodeURIComponent(params.get("rloc")!);
    if (params.get("msg")) updates.mainBodyText = decodeURIComponent(params.get("msg")!);
    if (params.get("dc_txt")) updates.dressCode = decodeURIComponent(params.get("dc_txt")!);
    
    const dccs = params.get("dccs");
    if (dccs) {
      try {
        updates.dressCodeColors = JSON.parse(decodeURIComponent(dccs));
      } catch (e) {
        console.error("Failed to parse dressCodeColors from URL");
      }
    }

    if (Object.keys(updates).length > 0) {
      setEventDetails(prev => ({ ...prev, ...updates }));
    }

    // Expiration check for specific date requested by user (April 16, 2026)
    // and any other date that has passed if not in admin/preview mode.
    const isPastEvent = updates.date && updates.date.includes("16") && updates.date.includes("Aprili");
    if (isPastEvent && !isViewMode) {
       // We can set a temporary status here for the static link
       setEventDetails(prev => ({ ...prev, status: 'expired' }));
    }
    
    if (to) setGuestName(decodeURIComponent(to));
    else setGuestName(eventDetails.defaultGuestName || "Mgeni Mualikwa");
    
    if (gt) setGuestTitle(decodeURIComponent(gt));
    else if (!isViewMode) setGuestTitle("Ndugu");
    if (gtype) setGuestType(decodeURIComponent(gtype));
    else if (!isViewMode) setGuestType("Single");
    if (img) setCardImage(decodeURIComponent(img));
    
    // Check for guest ID in URL
    const gid = params.get("gid");
    if (gid) setGuestId(gid);

    // Global Event Data Fetching
    const unsubscribeEvent = eventService.subscribeToEvent(activeEventId, (data) => {
      if (data) {
        setEventDetails(prev => ({
          ...prev,
          title: data.title || prev.title,
          subtitle: data.subtitle || prev.subtitle,
          host: data.host || prev.host,
          guestOfHonor: data.guestOfHonor || prev.guestOfHonor,
          date: data.date || prev.date,
          time: data.time || prev.time,
          churchLocation: data.churchLocation || prev.churchLocation,
          receptionLocation: data.receptionLocation || prev.receptionLocation,
          mainBodyText: data.mainBodyText || prev.mainBodyText,
          dressCode: data.dressCode || prev.dressCode,
          location: data.location || prev.location,
          mapUrl: data.locationMap || prev.mapUrl,
          dressCodeColors: data.dressCodeColors || prev.dressCodeColors,
          dressCodeColor: data.dressCodeColor || prev.dressCodeColor,
          staffMembers: data.staffMembers || [],
          templateId: data.templateId || 'digital',
          status: data.status || 'active'
        }));
        if (data.imageUrl) setCardImage(data.imageUrl);
      }
    });

    // Monitor Auth State
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeEvent();
    };
  }, [activeEventId]);

  // Listen for guest data if guestId is present
  useEffect(() => {
    if (guestId) {
      const unsubscribeGuest = guestService.subscribeToGuest(activeEventId, guestId, (data) => {
        if (data) {
          setCurrentGuestData(data);
          setGuestName(data.name);
          setGuestTitle(data.title);
          setGuestType(data.type);
        }
      });
      return () => unsubscribeGuest();
    }
  }, [guestId, activeEventId]);

  const generateLink = () => {
    const baseUrl = CUSTOM_DOMAIN 
      ? (CUSTOM_DOMAIN.endsWith('/') ? CUSTOM_DOMAIN.slice(0, -1) : CUSTOM_DOMAIN) + window.location.pathname
      : window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    
    // Add guest and image
    if (inputName) params.set("to", inputName);
    if (inputTitle) params.set("gt", inputTitle);
    if (inputGuestType) params.set("gtype", inputGuestType);
    params.set("img", cardImage);
    
    // Add all event details to the link
    params.set("t", eventDetails.title);
    params.set("st", eventDetails.subtitle);
    params.set("h", eventDetails.host);
    params.set("rel", eventDetails.relationship);
    params.set("gh", eventDetails.guestOfHonor);
    params.set("d", eventDetails.date);
    params.set("tm", eventDetails.time);
    params.set("l", eventDetails.location);
    params.set("mu", eventDetails.mapUrl || "");
    params.set("rp", eventDetails.rsvpPhone || "");
    params.set("dc", eventDetails.dressCode);
    params.set("dcd", eventDetails.dressCodeDetails);
    params.set("dcc", eventDetails.dressCodeColor);
    
    // Add view mode flag to hide settings for the guest
    params.set("view", "1");
    
    return `${baseUrl}?${params.toString()}`;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setCardImage(base64String);
        // Note: We don't put base64 in the URL because it's too long.
        // We tell the user to use a URL for the final link.
      };
      reader.readAsDataURL(file);
    }
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      alert(`${type} imekopiwa! Sasa unaweza kuipaste.`);
    } catch (err) {
      alert("Imeshindwa kukopi. Tafadhali jaribu tena.");
    }
  };

  const generateSMSText = () => {
    let salutation = `Ndugu ${inputName}`;
    if (inputTitle && inputTitle !== "KWA AJILI YA") {
      salutation = `${inputTitle} ${inputName}`;
    }
    return `${salutation}, Familia ya ${eventDetails.host} inakualika kwenye sherehe ya ${eventDetails.relationship} mpendwa ${eventDetails.guestOfHonor} itakayofanyika ${eventDetails.date}, ${eventDetails.location} kuanzia ${eventDetails.time}. Karibu sana.`;
  };

  const suggestColorName = async (colorHex: string, index: number) => {
    // Check for API Key with Vercel fallback
    const apiKey = (process.env.GEMINI_API_KEY || (import.meta as any).env.VITE_GEMINI_API_KEY) as string;
    
    if (!apiKey) {
      console.warn("GEMINI_API_KEY missing - Check Environment Variables");
      alert("AI Key haijapatikana (GEMINI_API_KEY). Tafadhali iweke kwenye Vercel settings kwanza.");
      return;
    }
    
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Wewe ni mtaalamu wa michoro na rangi. Kwa kutumia hex code ya rangi "${colorHex}", taja jina la rangi hiyo kwa neno MOJA au mawili mafupi (kwa Kiswahili au Kiingereza kinachojulikana kama 'Maroon', 'Navy Blue', 'Silver' n.k). Jina liwe fupi na la kueleweka. Toa jina la rangi TU, bila maelezo mengine yoyote.`;

      // @ts-ignore
      const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" });
      const response = await model.generateContent(prompt);
      
      const name = response.response.text().trim();

      if (name) {
        const newColors = [...(eventDetails.dressCodeColors || [])];
        if (newColors[index]) {
          newColors[index].name = name.toUpperCase().replace(/[#._*]/g, '');
          setEventDetails(prev => ({ ...prev, dressCodeColors: newColors }));
        }
      }
    } catch (error) {
       console.error("AI Color Suggestion Error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfcfb] flex flex-col items-center justify-center p-4 font-sans selection:bg-pink-100">
      {/* Expiration Guard: Only blocks if guest link (gid) is present */}
      {eventDetails.status === 'expired' && guestId && !isAdminMode && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-white z-[200] flex flex-col items-center justify-center p-8 text-center"
        >
          <div className="max-w-md space-y-6">
            <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="text-red-500 w-12 h-12" />
            </div>
            <h1 className="font-serif text-3xl font-bold text-gray-900 uppercase tracking-tighter">MWALIKO UMESHAISHA</h1>
            <p className="text-gray-500 leading-relaxed font-medium">
              Samahani, mwaliko huu ulikuwa wa tukio lililopatikana kwenye mfumo wetu la tarehe <span className="text-gray-900 font-bold">{eventDetails.date}</span>. 
              Tukio limekamilika na link imefungwa moja kwa moja (Expired).
            </p>
            <div className="pt-12 border-t border-gray-100">
               <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-6">Powered By</p>
               <img 
                 src="https://i.postimg.cc/vmR2r72K/ROM-MEDIA-LOGO.png" 
                 alt="ROM MEDIA LOGO" 
                 className="w-24 mx-auto opacity-30 grayscale" 
                 referrerPolicy="no-referrer" 
               />
            </div>
            <button 
              onClick={() => setIsAdminMode(true)}
              className="text-[9px] uppercase tracking-widest text-gray-300 hover:text-blue-400 transition-colors mt-12"
            >
              Admin Access
            </button>
          </div>
        </motion.div>
      )}

      {/* Background Decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-20">
        <div 
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl transition-colors duration-1000" 
          style={{ backgroundColor: eventDetails.dressCodeColor || '#fbcfe8' }} 
        />
        <div 
          className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full blur-3xl transition-colors duration-1000" 
          style={{ backgroundColor: eventDetails.dressCodeColor || '#bfdbfe' }} 
        />
      </div>

      {/* Welcome Message for New Visitors (No Guest Name) */}
      {/* Admin/Demo Notifications */}

      {!isViewMode && !guestId && !isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center max-w-sm px-4 relative z-20"
        >
          <h1 className="font-serif text-2xl text-gray-800 mb-2">Karibu Rom Events! 💌</h1>
          <p className="text-sm text-gray-600 leading-relaxed mb-4">
            Wasiliana nasi ili kutengezewa mwaliko wako wa kidijitali wa kisasa ndani ya dakika chache.
          </p>
          <div className="flex flex-col gap-2">
            <a 
              href="https://wa.me/255713310721?text=Habari%20ROM%20DIGITAL,%20nimeona%20tangazo%20lako%20na%20nahitaji%20mwaliko%20wa%20kidijitali."
              target="_blank"
              rel="noreferrer"
              className="py-3 px-6 bg-green-500 text-white rounded-full text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-green-600 transition-all shadow-lg"
            >
              <MessageCircle size={16} />
              Wasiliana Nasi (Order)
            </a>
          </div>
        </motion.div>
      )}
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.div 
            key="envelope"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.1, opacity: 0 }}
            className="cursor-pointer group relative z-50 text-center px-4"
            onClick={() => setIsOpen(true)}
          >
            {/* Realistic Envelope */}
            <div className="relative w-full max-w-[320px] aspect-[4/3] bg-[#f9f7f2] rounded-lg shadow-[0_20px_60px_rgba(0,0,0,0.18)] flex flex-col items-center justify-center p-8 overflow-hidden border border-[#e2ddd1]">
               {/* Decorative Flaps */}
               <div className="absolute inset-0 bg-[#edeae1] border-b border-[#d8d3c5] envelope-flap opacity-80 z-20 pointer-events-none"></div>
               <div className="absolute inset-0 bg-[#edeae1] border-t border-[#d8d3c5] envelope-bottom opacity-60 z-10 pointer-events-none"></div>
               <div className="absolute inset-0 bg-[#f4f1ea] border-r border-[#d8d3c5] envelope-left opacity-40 z-10 pointer-events-none"></div>
               <div className="absolute inset-0 bg-[#f4f1ea] border-l border-[#d8d3c5] envelope-right opacity-40 z-10 pointer-events-none"></div>
               
               <div className="relative z-30 text-center mt-auto mb-16">
                  <h2 className="font-script text-4xl text-gray-400 mb-6 opacity-80 italic lowercase first-letter:uppercase">Umealikwa</h2>
                  
                  {guestName ? (
                    <div className="space-y-2">
                      <p className="text-[9px] font-bold text-pink-400 uppercase tracking-widest animate-pulse">Umealikwa</p>
                      <p className="font-script text-5xl text-gray-800 animate-in fade-in slide-in-from-bottom-2 duration-700">
                        {guestTitle && <span className="text-xs font-sans font-bold text-gray-400 block mb-1 uppercase tracking-widest">{guestTitle}</span>}
                        {guestName}
                      </p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-3">
                         ({guestType || 'Single'})
                      </p>
                    </div>
                  ) : (
                    <p className="font-script text-4xl text-gray-400">Mgeni Mualikwa</p>
                  )}
               </div>
            </div>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center w-full min-h-screen pt-4 pb-20 overflow-y-auto px-4 md:px-0">
            {eventDetails.templateId === 'classic' ? (
              <ClassicCard 
                eventDetails={eventDetails} 
                guestId={guestId}
                currentGuestData={currentGuestData}
              />
            ) : (
              <DigitalCard 
                eventDetails={eventDetails} 
                cardImage={cardImage} 
                guestId={guestId} 
                activeEventId={activeEventId} 
                currentGuestData={currentGuestData}
              />
            )}
            
            <motion.button 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => setIsOpen(false)}
              className="mt-12 mb-12 text-[11px] text-gray-500 hover:text-pink-500 transition-colors uppercase tracking-widest font-bold bg-white/80 backdrop-blur-md py-3 px-8 rounded-full shadow-lg border border-gray-100 z-50 pointer-events-auto"
            >
              Funga Kadi
            </motion.button>
          </div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Button removed per user request as there is a prominent order button above the envelope */}


      {/* Generator toggle removed per user request to keep operations private inside AdminPanel */}
      <AnimatePresence>
        {/* Empty AnimatePresence as generator panel was removed */}
      </AnimatePresence>

      {/* Footer Info */}
      <footer className="mt-12 text-center space-y-4 pb-12">
        <div className="text-[10px] uppercase tracking-[0.3em] font-bold space-y-1 text-gray-400 opacity-60">
          <p>ROM DIGITAL SOLUTION SYSTEM - 2026</p>
          <p>+255 713 310721 | +255 784 000082</p>
        </div>
        <img 
          src="https://i.postimg.cc/vmR2r72K/ROM-MEDIA-LOGO.png" 
          alt="ROM DIGITAL Logo" 
          className="h-14 mx-auto opacity-90"
          referrerPolicy="no-referrer"
        />
        <div className="flex flex-col items-center gap-2 mt-4">
          <button 
            onClick={() => setIsAdminMode(true)}
            className="px-3 py-1 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors flex items-center gap-1 mx-auto"
          >
            <Settings size={10} />
            ADMIN LOGIN
          </button>
          <button 
            onClick={() => {
              const pin = prompt("Ingiza Staff PIN (Gate Access):");
              // Fallback to "0000" if no staff members are set yet
              const isAuthorized = (eventDetails.staffMembers && eventDetails.staffMembers.length > 0)
                ? eventDetails.staffMembers.some(m => m.pin === pin)
                : pin === "0000";

              if (isAuthorized) {
                setIsStaffAuth(true);
              } else {
                alert("PIN Sio sahihi!");
              }
            }}
            className="px-3 py-2 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition-colors flex items-center gap-2 mx-auto font-bold opacity-100"
          >
            <Scan size={12} />
            GATE STAFF LOGIN
          </button>
        </div>
      </footer>

      {/* Admin Panel Overlay */}
      {(isAdminMode || isStaffAuth) && (
        <AdminPanel 
          eventId={activeEventId} 
          onExit={() => {
            setIsAdminMode(false);
            setIsStaffAuth(false);
          }} 
          staffMode={isStaffAuth}
        />
      )}
    </div>
  );
}
