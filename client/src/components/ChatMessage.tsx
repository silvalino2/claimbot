import { cn } from "@/lib/utils";
import { type Claim } from "@shared/schema";
import { format } from "date-fns";
import { CheckCheck, Mic, FileImage, AlertTriangle, ShieldCheck, Clock, Car, Shield, Wrench, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface ChatMessageProps {
  claim: Claim;
}

export function ChatMessage({ claim }: ChatMessageProps) {
  return (
    <div className="flex flex-col gap-2 mb-4">
      {/* User Message Bubble */}
      <div className="flex justify-end">
        <div className={cn(
          "relative max-w-[85%] sm:max-w-[70%] rounded-lg px-3 py-2 text-sm shadow-sm message-bubble message-tail-out",
          "bg-[hsl(var(--chat-bubble-user))]"
        )}>
          {renderUserContent(claim)}
          <div className="flex justify-end items-center gap-1 mt-1">
            <span className="text-[10px] text-gray-500 leading-none">
              {claim.createdAt ? format(new Date(claim.createdAt), "h:mm a") : "Just now"}
            </span>
            <CheckCheck className="w-3 h-3 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Bot Response Bubble (Only if analyzed/responded) */}
      {(claim.aiResponse || claim.status !== 'received') && (
        <div className="flex justify-start">
          <div className={cn(
            "relative max-w-[90%] sm:max-w-[75%] rounded-lg px-3 py-2 text-sm shadow-sm message-bubble message-tail-in",
            "bg-[hsl(var(--chat-bubble-bot))]"
          )}>
            <div className="font-bold text-primary mb-1 text-xs">ClaimBot AI</div>
            
            {/* AI Insights Card */}
            <div className="bg-gray-50 rounded p-2 mb-2 border border-gray-100 space-y-2">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                   {getStatusIcon(claim.status)}
                   <span className={cn(
                     "capitalize font-bold text-xs px-1.5 py-0.5 rounded",
                     claim.status === 'fast-track' ? "bg-green-100 text-green-700" :
                     claim.status === 'flagged' ? "bg-red-100 text-red-700" :
                     "bg-blue-100 text-blue-700"
                   )}>
                     {claim.status === 'fast-track' ? 'Fast-Track' : 
                      claim.status === 'flagged' ? 'Flagged' : 'Manual Review'}
                   </span>
                </div>
                {claim.claimType && (
                  <Badge variant="secondary" className="text-[10px] h-5 gap-1">
                    {getClaimTypeIcon(claim.claimType)}
                    {claim.claimType}
                  </Badge>
                )}
              </div>

              {/* Trust Score / Image Score */}
              <div className="pt-1 border-t border-gray-100 space-y-2">
                {claim.type === 'voice' && claim.voiceTranscript && (
                  <div className="bg-white/50 p-1.5 rounded text-[10px] border border-gray-200">
                    <span className="font-bold block mb-0.5">Transcript:</span>
                    <span className="italic text-gray-600">"{claim.voiceTranscript}"</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span>Trust Score</span>
                  <span className={cn(
                    claim.confidenceScore! > 70 ? "text-green-600" : 
                    claim.confidenceScore! < 40 ? "text-red-600" : "text-blue-600"
                  )}>
                    {claim.confidenceScore}%
                  </span>
                </div>
                <Progress 
                  value={claim.confidenceScore} 
                  className={cn(
                    "h-1.5",
                    claim.confidenceScore! > 70 ? "bg-green-100" : 
                    claim.confidenceScore! < 40 ? "bg-red-100" : "bg-blue-100"
                  )} 
                />

                {claim.imageScore !== null && (
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-gray-500">Image Verification</span>
                    <span className="font-mono">{claim.imageScore}%</span>
                  </div>
                )}
              </div>

              {claim.feedback && (
                <div className="text-[10px] bg-white p-1 rounded border border-gray-200 text-gray-600">
                  <span className="font-bold">Recommendation: </span>
                  {claim.feedback}
                </div>
              )}

              {claim.entities && (Object.values(claim.entities).some(v => !!v)) && (
                <div className="pt-1 border-t border-gray-100 grid grid-cols-1 gap-1">
                  {claim.entities.date && (
                    <div className="flex items-center gap-1 text-[10px] text-gray-600">
                      <Clock className="w-2.5 h-2.5" />
                      <span>Date: {claim.entities.date}</span>
                    </div>
                  )}
                  {claim.entities.location && (
                    <div className="flex items-center gap-1 text-[10px] text-gray-600">
                      <Info className="w-2.5 h-2.5" />
                      <span>Loc: {claim.entities.location}</span>
                    </div>
                  )}
                  {claim.entities.asset && (
                    <div className="flex items-center gap-1 text-[10px] text-gray-600">
                      <Car className="w-2.5 h-2.5" />
                      <span>Asset: {claim.entities.asset}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <p className="whitespace-pre-wrap text-gray-800 leading-relaxed">
              {claim.aiResponse || "Analyzing your claim..."}
            </p>

            <div className="flex justify-end mt-1">
              <span className="text-[10px] text-gray-400">
                {claim.createdAt ? format(new Date(claim.createdAt), "h:mm a") : ""}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getClaimTypeIcon(type: string) {
  switch (type) {
    case 'accident': return <Car className="w-3 h-3" />;
    case 'theft': return <Shield className="w-3 h-3" />;
    case 'damage': return <Wrench className="w-3 h-3" />;
    default: return null;
  }
}

function renderUserContent(claim: Claim) {
  if (claim.type === 'voice') {
    return (
      <div className="flex items-center gap-3 min-w-[150px]">
        <div className="w-8 h-8 rounded-full bg-green-600/10 flex items-center justify-center text-green-700">
          <Mic className="w-4 h-4" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-gray-700">Voice Note</span>
          <span className="text-[10px] text-gray-500">0:15 • {claim.voiceTranscript ? "Transcribed" : "Processing"}</span>
        </div>
      </div>
    );
  }

  if (claim.type === 'image') {
    return (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 mb-1">
          <FileImage className="w-4 h-4 text-gray-600" />
          <span className="text-xs font-medium text-gray-700">Photo Attached</span>
        </div>
        {/* If we had the actual image URL, we'd show it here. For now, a placeholder or the content string if it's a URL */}
        <div className="w-full h-32 bg-gray-200 rounded flex items-center justify-center overflow-hidden relative">
             {/* Using a generic placeholder if content isn't a valid URL, assuming backend returns just a filename */}
            <img 
               src="https://images.unsplash.com/photo-1550989460-0adf9ea622e2?q=80&w=300&auto=format&fit=crop" 
               alt="Claim attachment"
               className="object-cover w-full h-full opacity-80"
            />
            {/* Descriptive comment for Unsplash: Car accident damage placeholder */}
        </div>
      </div>
    );
  }

  // Default Text
  return <p className="whitespace-pre-wrap text-gray-900">{claim.content}</p>;
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'analyzed': return <CheckCheck className="w-3.5 h-3.5 text-blue-500" />;
    case 'flagged': return <AlertTriangle className="w-3.5 h-3.5 text-red-500" />;
    case 'approved': return <ShieldCheck className="w-3.5 h-3.5 text-green-500" />;
    default: return <Clock className="w-3.5 h-3.5 text-gray-400" />;
  }
}
