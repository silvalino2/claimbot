import { useState, useRef } from "react";
import { Send, Mic, Camera, Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSendTextClaim, useSendImageClaim, useSendVoiceClaim } from "@/hooks/use-claims";
import { cn } from "@/lib/utils";

export function ChatInput() {
  const [text, setText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const sendText = useSendTextClaim();
  const sendImage = useSendImageClaim();
  const sendVoice = useSendVoiceClaim();

  const handleSend = () => {
    if (!text.trim()) return;
    sendText.mutate(text);
    setText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file); // Must match backend expectation

    // Simple heuristic: if image type, send as image, else ignore for demo
    if (file.type.startsWith("image/")) {
      sendImage.mutate(formData);
    } else if (file.type.startsWith("audio/")) {
       // Manual upload of audio file
      sendVoice.mutate(formData);
    }
    
    // Reset input
    e.target.value = "";
  };

  const toggleRecording = () => {
    // In a real app, this would use MediaRecorder API
    // For this demo, we'll simulate a recording state and then "send" a mock voice note
    if (!isRecording) {
      setIsRecording(true);
    } else {
      setIsRecording(false);
      // Simulate sending a voice file after stopping
      // We can't easily create a File object from nothing in browser without real recording
      // So we'll just trigger the text input with a special indicator for demo purposes
      // OR we could upload a dummy file. Let's send a text that says [Voice Note] for fallback
      sendText.mutate("[Voice Note Scanned]");
    }
  };

  const isPending = sendText.isPending || sendImage.isPending || sendVoice.isPending;

  return (
    <div className="bg-[#f0f2f5] px-4 py-2 flex items-center gap-2 border-t border-gray-200">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*,audio/*"
        onChange={handleFileChange}
      />

      <div className="flex items-center gap-1 text-gray-500">
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full hover:bg-gray-200/50"
          onClick={handleFileClick}
          disabled={isPending}
        >
          <Camera className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex-1 bg-white rounded-lg border border-gray-100 focus-within:ring-1 focus-within:ring-white/0 overflow-hidden shadow-sm flex items-center">
        <Input
          className="border-0 focus-visible:ring-0 shadow-none px-4 py-3 h-11 text-base bg-transparent placeholder:text-gray-400"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isPending}
        />
      </div>

      {text.trim() ? (
        <Button 
          onClick={handleSend}
          disabled={isPending}
          className={cn(
            "rounded-full w-11 h-11 p-0 flex-shrink-0 transition-all duration-200",
            "bg-primary hover:bg-primary/90 shadow-md hover:shadow-lg"
          )}
        >
          <Send className="w-5 h-5 text-white ml-0.5" />
        </Button>
      ) : (
        <Button 
          variant={isRecording ? "destructive" : "default"}
          onClick={toggleRecording}
          disabled={isPending}
          className={cn(
            "rounded-full w-11 h-11 p-0 flex-shrink-0 shadow-md transition-all duration-200",
             !isRecording && "bg-primary hover:bg-primary/90"
          )}
        >
          {isRecording ? <X className="w-5 h-5" /> : <Mic className="w-5 h-5 text-white" />}
        </Button>
      )}
    </div>
  );
}
