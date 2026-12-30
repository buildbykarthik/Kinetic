"use client";

import { useCallback, useState } from "react";
import { HabitsProvider, useHabits } from "@/components/HabitsProvider";
import PinLock from "@/components/PinLock";
import StatusBar from "@/components/StatusBar";
import Header from "@/components/Header";
import DayStrip from "@/components/DayStrip";
import HabitsList from "@/components/HabitsList";
import AnalyticsView from "@/components/AnalyticsView";
import ManageView from "@/components/ManageView";
import BottomNav from "@/components/BottomNav";
import HabitModal from "@/components/HabitModal";
import SettingsModal from "@/components/SettingsModal";
import InstallPrompt from "@/components/InstallPrompt";
import PullToRefresh from "@/components/PullToRefresh";

function AppShell() {
  const { activeTab, loading, syncWithSupabase } = useHabits();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editHabitId, setEditHabitId] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const handleOpenModal = (habitId?: string) => {
    setEditHabitId(habitId || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditHabitId(null);
  };

  const handleAppRefresh = useCallback(async () => {
    let shouldReload = false;

    await Promise.all([
      syncWithSupabase(),
      (async () => {
        if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
          return;
        }
        try {
          const reg = await navigator.serviceWorker.getRegistration();
          if (!reg) return;

          await reg.update();

          const waitingOrInstalling = reg.waiting || reg.installing;
          if (waitingOrInstalling) {
            shouldReload = true;
            if (reg.waiting) {
              reg.waiting.postMessage({ type: "SKIP_WAITING" });
            } else {
              await new Promise<void>((resolve) => {
                const timer = setTimeout(resolve, 2500);
                waitingOrInstalling.addEventListener("statechange", () => {
                  if (waitingOrInstalling.state === "installed" || waitingOrInstalling.state === "activated") {
                    clearTimeout(timer);
                    resolve();
                  }
                });
              });
              (reg.waiting ?? waitingOrInstalling).postMessage({ type: "SKIP_WAITING" });
            }
          }
        } catch {
          // Ignore offline SW update check failures
        }
      })(),
    ]);

    if (shouldReload) {
      window.location.reload();
    }
  }, [syncWithSupabase]);

  return (
    <div className="min-h-[100dvh] w-full bg-[#f5f5f7] dark:bg-[#121316] kinetic-grid-bg text-zinc-900 dark:text-white flex flex-col transition-colors duration-200">
      <div className="w-full max-w-xl mx-auto flex-1 flex flex-col relative sm:border-x sm:border-zinc-200/80 dark:sm:border-zinc-800/80">
        <div className="sticky top-0 w-full z-30">
          <StatusBar onOpenSettings={() => setIsSettingsOpen(true)} />
        </div>

        <PullToRefresh
          disabled={isModalOpen || isSettingsOpen}
          onRefresh={handleAppRefresh}
        >
          <main className="flex-1 pb-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-28 gap-3">
                <div className="w-8 h-8 border-2 border-[#FF4F00] border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                  Loading habits...
                </p>
              </div>
            ) : activeTab === "dashboard" ? (
              <div className="space-y-3">
                <Header />
                <DayStrip />
                <HabitsList onOpenModal={handleOpenModal} />
              </div>
            ) : activeTab === "manage" ? (
              <ManageView onOpenModal={handleOpenModal} />
            ) : (
              <AnalyticsView />
            )}
          </main>
        </PullToRefresh>

        <div className="sticky bottom-0 w-full z-30">
          <BottomNav />
        </div>
      </div>

      <HabitModal
        isOpen={isModalOpen}
        editHabitId={editHabitId}
        onClose={handleCloseModal}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <InstallPrompt />
    </div>
  );
}

export default function Home() {
  return (
    <PinLock>
      <HabitsProvider>
        <AppShell />
      </HabitsProvider>
    </PinLock>
  );
}
