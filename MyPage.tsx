/**
 * MyPage.tsx — 마이페이지
 * 프로필 관리, 캐릭터 관리, 데이터 관리
 */

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { User, Wand2, Database } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useMyPage } from "@/hooks/useMyPage";
import MyPageProfileTab from "@/components/MyPageProfileTab";
import MyPageCharacterTab from "@/components/MyPageCharacterTab";
import MyPageDataTab from "@/components/MyPageDataTab";
import { cn } from "@/lib/utils";

type TabType = "profile" | "characters" | "data";

const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
  { id: "profile", label: "프로필", icon: <User size={18} /> },
  { id: "characters", label: "캐릭터", icon: <Wand2 size={18} /> },
  { id: "data", label: "데이터", icon: <Database size={18} /> },
];

export default function MyPage() {
  const { user } = useAuth();
  const {
    profile,
    myCharacters,
    loading,
    loadProfile,
    loadMyCharacters,
    updateProfileName,
    updateProfileBio,
    updateProfilePhoto,
    addCharacter,
    updateCharacter,
    deleteCharacter,
    exportData,
    importData,
    deleteAllData,
  } = useMyPage();

  const [activeTab, setActiveTab] = useState<TabType>("profile");

  useEffect(() => {
    loadProfile();
    loadMyCharacters();
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-white">로그인이 필요합니다</h2>
          <p className="text-white/60">
            마이페이지를 사용하려면 먼저 로그인해주세요
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5">
      {/* 페이지 헤더 */}
      <section className="relative px-4 py-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-accent/10 to-transparent" />

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative max-w-4xl mx-auto"
        >
          <h1
            className="text-5xl font-black text-gradient-premium mb-2"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            마이페이지
          </h1>
          <p className="text-white/60">
            프로필을 관리하고 캐릭터를 정리하세요
          </p>
        </motion.div>
      </section>

      {/* 탭 네비게이션 */}
      <div className="sticky top-16 z-30 bg-gradient-to-b from-background via-background to-background/80 backdrop-blur-2xl border-b border-border/50 px-4">
        <div className="max-w-4xl mx-auto flex gap-2 overflow-x-auto py-4">
          {tabs.map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all",
                activeTab === tab.id
                  ? "bg-gradient-to-r from-primary to-accent text-white shadow-lg"
                  : "bg-white/5 hover:bg-white/10 text-white/70 hover:text-white"
              )}
            >
              {tab.icon}
              {tab.label}
            </motion.button>
          ))}
        </div>
      </div>

      {/* 탭 콘텐츠 */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === "profile" && (
            <MyPageProfileTab
              profile={profile}
              onUpdateName={updateProfileName}
              onUpdateBio={updateProfileBio}
              onUpdatePhoto={updateProfilePhoto}
            />
          )}

          {activeTab === "characters" && (
            <MyPageCharacterTab
              characters={myCharacters}
              onAddCharacter={() => {
                // 체크리스트 페이지로 이동하여 캐릭터 추가
                window.location.href = "/checklist";
              }}
              onUpdateCharacter={updateCharacter}
              onDeleteCharacter={deleteCharacter}
            />
          )}

          {activeTab === "data" && (
            <MyPageDataTab
              onExport={exportData}
              onImport={importData}
              onDeleteAll={deleteAllData}
              loading={loading}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
}
