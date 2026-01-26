import { cn } from "@/lib/utils";
import { type Claim } from "@shared/schema";
import { format } from "date-fns";
import { CheckCheck, Mic, FileImage, AlertTriangle, ShieldCheck, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ChatMessageProps {
  claim: Claim;
}

export function ChatMessage({ claim }: ChatMessageProps) {
  const isUser = true; // In this demo, user sends the claim initially. But wait, bot reply is separate?
  // Actually, the schema has `content` (user input) and `aiResponse` (bot output).
  // We can render TWO bubbles if both exist, or treat the claim object as a conversation turn.
  // Design decision: We'll render the User's input first, and if there's an AI response, render that below it.
  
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
            
            {/* Status Card inside Bot Message */}
            <div className="bg-gray-50 rounded p-2 mb-2 border border-gray-100">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                   {getStatusIcon(claim.status)}
                   <span className="capitalize font-medium text-xs text-gray-700">{claim.status}</span>
                </div>
                {claim.riskScore !== null && (
                  <Badge variant={claim.riskScore > 50 ? "destructive" : "outline"} className="text-[10px] h-5">
                    Risk: {claim.riskScore}/100
                  </Badge>
                )}
              </div>
              
              {claim.imageScore !== null && (
                <div className="mt-2 text-xs text-gray-500 flex justify-between">
                  <span>Damage Assess:</span>
                  <span className="font-mono font-bold">{claim.imageScore}%</span>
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
