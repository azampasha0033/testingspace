import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { restrictedNumbersService, AddRestrictedNumberPayload } from "@/services/restrictedNumbersService";
import { useToast } from "@/hooks/use-toast";
import { getClientIdByRole } from "@/utils/roleUtils";
import { socketService } from "@/services/socketService";

export const useRestrictedNumbers = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const clientId = getClientIdByRole(user);
  const apiKey = localStorage.getItem("apiKey") || "";

  // Fetch restricted numbers
  const {
    data: restrictedNumbers = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["restrictedNumbers", clientId],
    queryFn: () => restrictedNumbersService.getRestrictedNumbers(clientId, apiKey),
    enabled: !!clientId && !!apiKey,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Upload CSV mutation
  const uploadCSVMutation = useMutation({
    mutationFn: (file: File) => restrictedNumbersService.uploadCSV(clientId, apiKey, file),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["restrictedNumbers", clientId] });
      toast({
        title: "Success",
        description: response.message || `${response.count} numbers uploaded successfully`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to upload CSV",
        variant: "destructive",
      });
    },
  });

  // Add restricted number mutation
  const addRestrictedNumberMutation = useMutation({
    mutationFn: (payload: AddRestrictedNumberPayload) =>
      restrictedNumbersService.addRestrictedNumber(clientId, apiKey, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["restrictedNumbers", clientId] });
      toast({
        title: "Success",
        description: "Restricted number added successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add restricted number",
        variant: "destructive",
      });
    },
  });

  // Delete restricted number mutation
  const deleteRestrictedNumberMutation = useMutation({
    mutationFn: (phoneNumber: string) =>
      restrictedNumbersService.deleteRestrictedNumber(clientId, apiKey, phoneNumber),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["restrictedNumbers", clientId] });
      toast({
        title: "Success",
        description: "Restricted number deleted successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete restricted number",
        variant: "destructive",
      });
    },
  });

  // Socket listeners for real-time updates
  useEffect(() => {
    if (!clientId) return;

    const handleRestrictedNumberAdded = (data: any) => {
      console.log("Restricted number added via socket:", data);
      queryClient.invalidateQueries({ queryKey: ["restrictedNumbers", clientId] });
    };

    const handleRestrictedNumberDeleted = (data: any) => {
      console.log("Restricted number deleted via socket:", data);
      queryClient.invalidateQueries({ queryKey: ["restrictedNumbers", clientId] });
    };

    const handleRestrictedNumbersUploaded = (data: any) => {
      console.log("Restricted numbers uploaded via socket:", data);
      queryClient.invalidateQueries({ queryKey: ["restrictedNumbers", clientId] });
      if (data.count) {
        toast({
          title: "Numbers Updated",
          description: `${data.count} restricted numbers updated`,
        });
      }
    };

    socketService.on("restrictedNumberAdded", handleRestrictedNumberAdded);
    socketService.on("restrictedNumberDeleted", handleRestrictedNumberDeleted);
    socketService.on("restrictedNumbersUploaded", handleRestrictedNumbersUploaded);

    return () => {
      socketService.off("restrictedNumberAdded", handleRestrictedNumberAdded);
      socketService.off("restrictedNumberDeleted", handleRestrictedNumberDeleted);
      socketService.off("restrictedNumbersUploaded", handleRestrictedNumbersUploaded);
    };
  }, [clientId, queryClient, toast]);

  return {
    restrictedNumbers,
    isLoading,
    error: error?.message || null,
    refetch,
    uploadCSV: uploadCSVMutation.mutate,
    addRestrictedNumber: addRestrictedNumberMutation.mutate,
    deleteRestrictedNumber: deleteRestrictedNumberMutation.mutate,
    isUploading: uploadCSVMutation.isPending,
    isAdding: addRestrictedNumberMutation.isPending,
    isDeleting: deleteRestrictedNumberMutation.isPending,
  };
};
