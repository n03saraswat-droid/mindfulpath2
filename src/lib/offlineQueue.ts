import { useState, useEffect } from "react";
import { openDB, DBSchema, IDBPDatabase } from "idb";

interface OfflineQueueDB extends DBSchema {
  pendingMoods: {
    key: string;
    value: {
      id: string;
      userId: string;
      mood: string;
      note: string | null;
      loggedAt: string;
      createdAt: string;
      retryCount: number;
    };
    indexes: { "by-user": string };
  };
  pendingGratitude: {
    key: string;
    value: {
      id: string;
      userId: string;
      entryText: string;
      loggedAt: string;
      createdAt: string;
      retryCount: number;
    };
    indexes: { "by-user": string };
  };
  pendingXP: {
    key: string;
    value: {
      id: string;
      userId: string;
      eventType: string;
      description: string;
      retryCount: number;
    };
    indexes: { "by-user": string };
  };
}

let dbInstance: IDBPDatabase<OfflineQueueDB> | null = null;

export const getOfflineDB = async (): Promise<IDBPDatabase<OfflineQueueDB>> => {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<OfflineQueueDB>("mindfulpath-offline", 1, {
    upgrade(db) {
      const moodStore = db.createObjectStore("pendingMoods", { keyPath: "id" });
      moodStore.createIndex("by-user", "userId");

      const gratitudeStore = db.createObjectStore("pendingGratitude", { keyPath: "id" });
      gratitudeStore.createIndex("by-user", "userId");

      const xpStore = db.createObjectStore("pendingXP", { keyPath: "id" });
      xpStore.createIndex("by-user", "userId");
    },
  });

  return dbInstance;
};

// Generate UUID for offline entries
const generateId = () => crypto.randomUUID();

export const queueMoodOffline = async (
  userId: string,
  mood: string,
  note: string | null,
  loggedAt: string
) => {
  const db = await getOfflineDB();
  const id = generateId();
  await db.add("pendingMoods", {
    id,
    userId,
    mood,
    note,
    loggedAt,
    createdAt: new Date().toISOString(),
    retryCount: 0,
  });
  return id;
};

export const queueGratitudeOffline = async (
  userId: string,
  entryText: string,
  loggedAt: string
) => {
  const db = await getOfflineDB();
  const id = generateId();
  await db.add("pendingGratitude", {
    id,
    userId,
    entryText,
    loggedAt,
    createdAt: new Date().toISOString(),
    retryCount: 0,
  });
  return id;
};

export const queueXPOffline = async (
  userId: string,
  eventType: string,
  description: string
) => {
  const db = await getOfflineDB();
  const id = generateId();
  await db.add("pendingXP", {
    id,
    userId,
    eventType,
    description,
    retryCount: 0,
  });
  return id;
};

export const getPendingMoods = async (userId: string) => {
  const db = await getOfflineDB();
  return db.getAllFromIndex("pendingMoods", "by-user", userId);
};

export const getPendingGratitude = async (userId: string) => {
  const db = await getOfflineDB();
  return db.getAllFromIndex("pendingGratitude", "by-user", userId);
};

export const getPendingXP = async (userId: string) => {
  const db = await getOfflineDB();
  return db.getAllFromIndex("pendingXP", "by-user", userId);
};

export const removePendingMood = async (id: string) => {
  const db = await getOfflineDB();
  await db.delete("pendingMoods", id);
};

export const removePendingGratitude = async (id: string) => {
  const db = await getOfflineDB();
  await db.delete("pendingGratitude", id);
};

export const removePendingXP = async (id: string) => {
  const db = await getOfflineDB();
  await db.delete("pendingXP", id);
};

export const incrementRetryCount = async (store: keyof OfflineQueueDB, id: string) => {
  const db = await getOfflineDB();
  const item = await db.get(store, id);
  if (item) {
    item.retryCount += 1;
    await db.put(store, item);
  }
};

export const getAllPendingCounts = async (userId: string) => {
  const [moods, gratitude, xp] = await Promise.all([
    getPendingMoods(userId),
    getPendingGratitude(userId),
    getPendingXP(userId),
  ]);
  return {
    moods: moods.length,
    gratitude: gratitude.length,
    xp: xp.length,
    total: moods.length + gratitude.length + xp.length,
  };
};

// Sync function to be called when online
export const syncOfflineData = async (
  userId: string,
  supabase: any,
  toast: (opts: { title: string; description?: string; variant?: "default" | "destructive" }) => void
) => {
  const [moods, gratitude, xp] = await Promise.all([
    getPendingMoods(userId),
    getPendingGratitude(userId),
    getPendingXP(userId),
  ]);

  let synced = 0;
  let failed = 0;

  // Sync moods
  for (const mood of moods) {
    try {
      const { error } = await supabase.from("mood_entries").upsert({
        id: mood.id,
        user_id: mood.userId,
        mood: mood.mood,
        note: mood.note,
        logged_at: mood.loggedAt,
        created_at: mood.createdAt,
      });
      if (error) throw error;
      await removePendingMood(mood.id);
      synced++;
    } catch (e) {
      await incrementRetryCount("pendingMoods", mood.id);
      failed++;
    }
  }

  // Sync gratitude
  for (const entry of gratitude) {
    try {
      const { error } = await supabase.from("gratitude_entries").upsert({
        id: entry.id,
        user_id: entry.userId,
        entry_text: entry.entryText,
        logged_at: entry.loggedAt,
        created_at: entry.createdAt,
      });
      if (error) throw error;
      await removePendingGratitude(entry.id);
      synced++;
    } catch (e) {
      await incrementRetryCount("pendingGratitude", entry.id);
      failed++;
    }
  }

  // Sync XP (call RPC)
  for (const xpEntry of xp) {
    try {
      const { error } = await supabase.rpc("award_xp", {
        _event_type: xpEntry.eventType,
        _description: xpEntry.description,
      });
      if (error) throw error;
      await removePendingXP(xpEntry.id);
      synced++;
    } catch (e) {
      await incrementRetryCount("pendingXP", xpEntry.id);
      failed++;
    }
  }

  if (synced > 0) {
    toast({ title: `Synced ${synced} offline item${synced > 1 ? "s" : ""}` });
  }
  if (failed > 0) {
    toast({ variant: "destructive", title: `${failed} item${failed > 1 ? "s" : ""} failed to sync`, description: "Will retry automatically" });
  }

  return { synced, failed };
};

// Online/offline detection hook
export const useOnlineStatus = () => {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const updateOnline = () => setIsOnline(navigator.onLine);
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    updateOnline();
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);

  return isOnline;
};