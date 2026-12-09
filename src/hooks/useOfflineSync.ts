import { useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useOnlineStatus, syncOfflineData, getAllPendingCounts } from "@/lib/offlineQueue";

export const useOfflineSync = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const isOnline = useOnlineStatus();

  const sync = useCallback(async () => {
    if (!user || !isOnline) return;
    await syncOfflineData(user.id, supabase, toast);
  }, [user, isOnline, toast]);

  // Sync when coming online
  useEffect(() => {
    if (isOnline) {
      sync();
    }
  }, [isOnline, sync]);

  // Periodic sync while online
  useEffect(() => {
    if (!isOnline) return;
    const interval = setInterval(sync, 5 * 60 * 1000); // Every 5 minutes
    return () => clearInterval(interval);
  }, [isOnline, sync]);

  const getPendingCounts = useCallback(async () => {
    if (!user) return { moods: 0, gratitude: 0, xp: 0, total: 0 };
    return getAllPendingCounts(user.id);
  }, [user]);

  return { isOnline, sync, getPendingCounts };
};

export default useOfflineSync;