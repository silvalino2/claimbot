import { useEffect, useRef } from "react";
import { useClaims } from "@/hooks/use-claims";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { Bot, Phone, Video, MoreVertical, Wifi } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Chat() {
  const { data: claims, isLoading, isError } = useClaims();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [claims]);

  if (isError) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-800">Connection Error</h2>
          <p className="text-gray-500">Could not connect to ClaimBot server.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center min-h-screen bg-[#d1d7db] py-0 md:py-8">
      {/* Main Container - Constrained width on desktop to look like mobile app */}
      <div className="w-full max-w-md md:max-w-lg lg:max-w-2xl bg-[#efeae2] h-[100dvh] md:h-[850px] md:rounded-[30px] md:shadow-2xl overflow-hidden flex flex-col border border-gray-300/50 relative">
        
        {/* Subtle Background Pattern Layer */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-40 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-repeat opacity-[0.06]"></div>

        {/* Header */}
        <header className="bg-[#008069] text-white px-4 py-3 flex items-center justify-between z-10 shadow-sm flex-shrink-0">
          <div className="flex items-center gap-3">
             <ButtonBack />
             <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10 border border-white/20">
                  <AvatarImage src="/bot-avatar.png" />
                  <AvatarFallback className="bg-white/20 text-white font-bold">AI</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <h1 className="font-semibold text-base leading-tight">ClaimBot AI</h1>
                  <span className="text-[11px] text-white/80 font-medium">Online</span>
                </div>
             </div>
          </div>
          
          <div className="flex items-center gap-4 text-white/90">
            <Video className="w-5 h-5 cursor-pointer hover:text-white" />
            <Phone className="w-5 h-5 cursor-pointer hover:text-white" />
            <MoreVertical className="w-5 h-5 cursor-pointer hover:text-white" />
          </div>
        </header>

        {/* Encrypted Notice */}
        <div className="px-4 pt-4 pb-2 text-center z-10">
          <div className="bg-[#FEECDC] text-[#5E5E5E] text-[10px] py-1.5 px-3 rounded-lg inline-block shadow-sm font-medium">
            Messages are end-to-end encrypted. No one outside of this chat, not even ClaimBot, can read or listen to them.
          </div>
        </div>

        {/* Messages List */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 z-10 scroll-smooth space-y-2"
        >
          {isLoading ? (
            <div className="space-y-4 pt-4">
              <Skeleton className="h-16 w-3/4 ml-auto rounded-xl bg-gray-300/50" />
              <Skeleton className="h-24 w-2/3 mr-auto rounded-xl bg-gray-300/50" />
              <Skeleton className="h-10 w-1/2 ml-auto rounded-xl bg-gray-300/50" />
            </div>
          ) : claims && claims.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-60">
               <Bot className="w-16 h-16 text-gray-400 mb-4" />
               <h3 className="text-lg font-medium text-gray-600">Start a new claim</h3>
               <p className="text-sm text-gray-500 max-w-xs mt-2">
                 Send a message, photo, or voice note to begin your insurance claim process.
               </p>
            </div>
          ) : (
            claims?.map((claim) => (
              <ChatMessage key={claim.id} claim={claim} />
            ))
          )}
        </div>

        {/* Input Area */}
        <div className="z-10 bg-[#f0f2f5]">
          <ChatInput />
        </div>
      </div>
    </div>
  );
}

// Simple back arrow for aesthetic
function ButtonBack() {
  return (
    <button className="md:hidden mr-1">
      <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="text-white"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
    </button>
  );
}
