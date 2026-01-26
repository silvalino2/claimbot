import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// Fetch all claims (chat history)
export function useClaims() {
  return useQuery({
    queryKey: [api.claims.list.path],
    queryFn: async () => {
      const res = await fetch(api.claims.list.path);
      if (!res.ok) throw new Error("Failed to fetch claims");
      return api.claims.list.responses[200].parse(await res.json());
    },
    // Poll every 5 seconds to simulate real-time updates for "processing" claims
    refetchInterval: 5000, 
  });
}

// Send Text Claim
export function useSendTextClaim() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (text: string) => {
      // Validate with schema first
      const validatedInput = api.claims.processText.input.parse({ text });
      
      const res = await fetch(api.claims.processText.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedInput),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to send message");
      }
      return api.claims.processText.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.claims.list.path] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Upload Image Claim
export function useSendImageClaim() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (formData: FormData) => {
      // Note: We don't JSON.stringify FormData, and let browser set Content-Type boundary
      const res = await fetch(api.claims.processImage.path, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to upload image");
      }
      return api.claims.processImage.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.claims.list.path] });
    },
    onError: (error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Upload Voice Claim
export function useSendVoiceClaim() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await fetch(api.claims.processVoice.path, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to upload voice note");
      }
      return api.claims.processVoice.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.claims.list.path] });
    },
    onError: (error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
