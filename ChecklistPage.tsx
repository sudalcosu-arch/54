/**
 * ChecklistPage.tsx — Connekt-style Checklist with Shared Characters
 * 코넥트 앱 스타일의 공유 캐릭터 + 사진 업로드 기능
 */

import { useState } from "react";
import { useFirebaseSync } from "@/hooks/useFirebaseSync";
import { Plus, Trash2, Check, ChevronDown, ChevronUp, Package, Wrench, Hammer, X, Share2, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { motion } from "framer-motion";
import ImageUploadInput from "@/components/ImageUploadInput";

interface CheckItem {
  id: string;
  label: string;
  checked: boolean;
  category: string;
}

interface Character {
  id: string;
  name: string;
  series: string;
  items: CheckItem[];
  color: string;
  imageUrl?: string;
  createdBy?: string; // 누가 만들었는지
  isShared?: boolean; // 공유 캐릭터인지
  createdAt?: number;
}

interface CraftProject {
  id: string;
  name: string;
  character: string;
  progress: number;
  notes: string;
  imageUrl?: string;
}

const ITEM_CATEGORIES = ["의상", "가발", "렌즈", "신발", "소품", "메이크업", "기타"];
const CHARACTER_COLORS = [
  "oklch(0.76 0.14 55)",
  "oklch(0.72 0.18 320)",
  "oklch(0.65 0.15 200)",
  "oklch(0.70 0.12 140)",
  "oklch(0.68 0.16 260)",
];

const SURVIVAL_KIT_DEFAULTS: CheckItem[] = [
  { id: "sk1", label: "옷핀 (안전핀)", checked: false, category: "수선" },
  { id: "sk2", label: "실핀 / 헤어핀", checked: false, category: "수선" },
  { id: "sk3", label: "양면테이프", checked: false, category: "수선" },
  { id: "sk4", label: "바느질 세트 (실, 바늘)", checked: false, category: "수선" },
  { id: "sk5", label: "수정 화장품 (파우더, 립)", checked: false, category: "메이크업" },
  { id: "sk6", label: "렌즈 케이스 + 식염수", checked: false, category: "렌즈" },
  { id: "sk7", label: "보조배터리", checked: false, category: "전자기기" },
  { id: "sk8", label: "충전 케이블", checked: false, category: "전자기기" },
  { id: "sk9", label: "에너지바 / 간식", checked: false, category: "기타" },
  { id: "sk10", label: "진통제 / 상비약", checked: false, category: "기타" },
  { id: "sk11", label: "물 / 음료", checked: false, category: "기타" },
  { id: "sk12", label: "우산 / 우비", checked: false, category: "기타" },
  { id: "sk13", label: "통관번호 메모", checked: false, category: "서류" },
  { id: "sk14", label: "행사 티켓 / QR", checked: false, category: "서류" },
];

const STORAGE_KEYS = {
  characters: "cosatelier_characters",
  sharedCharacters: "cosatelier_shared_characters",
  survivalKit: "cosatelier_survival_kit",
  craftProjects: "cosatelier_craft_projects",
  userId: "cosatelier_user_id",
};

// 사용자 ID 생성/가져오기
function getUserId(): string {
  let userId = localStorage.getItem(STORAGE_KEYS.userId);
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem(STORAGE_KEYS.userId, userId);
  }
  return userId;
}

type TabType = "personal" | "shared" | "survival" | "craft";

export default function ChecklistPage() {
  const [activeTab, setActiveTab] = useState<TabType>("personal");
  const userId = getUserId();

  // 개인 캐릭터
  const [characters, setCharacters] = useFirebaseSync<Character[]>('characters', [], 'characters');
  // 공유 캐릭터
  const [sharedCharacters, setSharedCharacters] = useFirebaseSync<Character[]>('sharedCharacters', [], 'sharedCharacters');
  const [survivalKit, setSurvivalKit] = useFirebaseSync<CheckItem[]>('survivalKit', SURVIVAL_KIT_DEFAULTS, 'survivalKit');
  const [craftProjects, setCraftProjects] = useFirebaseSync<CraftProject[]>('craftProjects', [], 'craftProjects');

  // UI 상태
  const [showAddChar, setShowAddChar] = useState(false);
  const [newCharName, setNewCharName] = useState("");
  const [newCharSeries, setNewCharSeries] = useState("");
  const [newCharImage, setNewCharImage] = useState<string | undefined>();
  const [expandedChar, setExpandedChar] = useState<string | null>(null);
  const [newItemLabel, setNewItemLabel] = useState("");
  const [newItemCategory, setNewItemCategory] = useState("의상");
  const [addingItemTo, setAddingItemTo] = useState<string | null>(null);
  const [showAddCraft, setShowAddCraft] = useState(false);
  const [newCraftName, setNewCraftName] = useState("");
  const [newCraftChar, setNewCraftChar] = useState("");

  const addCharacter = (isShared: boolean = false) => {
    if (!newCharName.trim()) return;

    const newChar: Character = {
      id: Date.now().toString(),
      name: newCharName.trim(),
      series: newCharSeries.trim(),
      items: [],
      color: CHARACTER_COLORS[(characters.length + sharedCharacters.length) % CHARACTER_COLORS.length],
      imageUrl: newCharImage,
      createdBy: userId,
      isShared,
      createdAt: Date.now(),
    };

    if (isShared) {
      setSharedCharacters((prev) => [...prev, newChar]);
      toast.success(`${newChar.name}이(가) 공유되었습니다`);
    } else {
      setCharacters((prev) => [...prev, newChar]);
      toast.success(`${newChar.name} 캐릭터가 추가되었습니다`);
    }

    setNewCharName("");
    setNewCharSeries("");
    setNewCharImage(undefined);
    setShowAddChar(false);
  };

  const deleteCharacter = (id: string, isShared: boolean = false) => {
    if (isShared) {
      setSharedCharacters((prev) => prev.filter((c) => c.id !== id));
    } else {
      setCharacters((prev) => prev.filter((c) => c.id !== id));
    }
    toast.success("캐릭터가 삭제되었습니다");
  };

  const toggleItem = (charId: string, itemId: string, isShared: boolean = false) => {
    const updateFn = isShared ? setSharedCharacters : setCharacters;
    updateFn((prev) =>
      prev.map((c) =>
        c.id === charId
          ? {
              ...c,
              items: c.items.map((item) =>
                item.id === itemId ? { ...item, checked: !item.checked } : item
              ),
            }
          : c
      )
    );
  };

  const addItemToChar = (charId: string, isShared: boolean = false) => {
    if (!newItemLabel.trim()) return;
    const newItem: CheckItem = {
      id: Date.now().toString(),
      label: newItemLabel.trim(),
      checked: false,
      category: newItemCategory,
    };
    const updateFn = isShared ? setSharedCharacters : setCharacters;
    updateFn((prev) =>
      prev.map((c) => (c.id === charId ? { ...c, items: [...c.items, newItem] } : c))
    );
    setNewItemLabel("");
  };

  const deleteItem = (charId: string, itemId: string, isShared: boolean = false) => {
    const updateFn = isShared ? setSharedCharacters : setCharacters;
    updateFn((prev) =>
      prev.map((c) =>
        c.id === charId ? { ...c, items: c.items.filter((i) => i.id !== itemId) } : c
      )
    );
  };

  const toggleSurvival = (id: string) => {
    setSurvivalKit((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const resetSurvival = () => {
    setSurvivalKit(SURVIVAL_KIT_DEFAULTS);
    toast.success("생존 키트가 초기화되었습니다");
  };

  const addCraftProject = () => {
    if (!newCraftName.trim()) return;
    const project: CraftProject = {
      id: Date.now().toString(),
      name: newCraftName.trim(),
      character: newCraftChar.trim(),
      progress: 0,
      notes: "",
    };
    setCraftProjects((prev) => [...prev, project]);
    setNewCraftName("");
    setNewCraftChar("");
    setShowAddCraft(false);
    toast.success("제작 프로젝트가 추가되었습니다");
  };

  const updateCraftProgress = (id: string, progress: number) => {
    setCraftProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, progress } : p))
    );
  };

  const deleteCraftProject = (id: string) => {
    setCraftProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    { key: "personal", label: "내 캐릭터", icon: <Lock size={16} /> },
    { key: "shared", label: "공유 캐릭터", icon: <Share2 size={16} /> },
    { key: "survival", label: "생존 키트", icon: <Wrench size={16} /> },
    { key: "craft", label: "제작 공정", icon: <Hammer size={16} /> },
  ];

  const renderCharacterCard = (char: Character, isShared: boolean) => {
    const checkedCount = char.items.filter((i) => i.checked).length;
    const totalCount = char.items.length;
    const progress = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;
    const isExpanded = expandedChar === char.id;

    return (
      <motion.div
        key={char.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="isometric-card overflow-hidden"
      >
        {/* 카드 헤더 */}
        <div
          className="p-4 cursor-pointer flex items-center justify-between hover:bg-primary/5 transition-colors"
          onClick={() => setExpandedChar(isExpanded ? null : char.id)}
        >
          <div className="flex items-center gap-3 flex-1">
            {char.imageUrl ? (
              <img
                src={char.imageUrl}
                alt={char.name}
                className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-border/50"
              />
            ) : (
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold flex-shrink-0"
                style={{ background: `${char.color}20`, border: `2px solid ${char.color}40`, color: char.color }}
              >
                {char.name[0]}
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white">{char.name}</h3>
                {isShared && <Share2 size={14} className="text-accent" />}
              </div>
              {char.series && <p className="text-xs text-white/50">{char.series}</p>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-bold text-white">{progress}%</div>
              <div className="text-xs text-white/50">{checkedCount}/{totalCount}</div>
            </div>
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </div>
        </div>

        {/* 진행률 바 */}
        <div className="px-4 pb-3">
          <div className="h-2 bg-background/50 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
              className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
            />
          </div>
        </div>

        {/* 확장 콘텐츠 */}
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-border/20 bg-background/30 p-4 space-y-2"
          >
            {/* 체크 항목 */}
            {char.items.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-primary/5 transition-colors group"
              >
                <button
                  onClick={() => toggleItem(char.id, item.id, isShared)}
                  className={cn(
                    "w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 transition-all",
                    item.checked
                      ? "bg-gradient-to-r from-primary to-accent"
                      : "border-2 border-border/50 hover:border-primary"
                  )}
                >
                  {item.checked && <Check size={16} className="text-white" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={cn("text-sm font-medium", item.checked ? "line-through text-white/50" : "text-white")}>
                    {item.label}
                  </p>
                  <p className="text-xs text-white/40">{item.category}</p>
                </div>
                <button
                  onClick={() => deleteItem(char.id, item.id, isShared)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-white/40 hover:text-destructive"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))}

            {/* 항목 추가 */}
            {addingItemTo === char.id ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 border border-border/30 rounded-lg space-y-2 bg-background/50"
              >
                <input
                  type="text"
                  placeholder="항목명"
                  value={newItemLabel}
                  onChange={(e) => setNewItemLabel(e.target.value)}
                  className="w-full bg-background/50 border border-border/50 rounded px-2 py-1.5 text-sm text-white placeholder-white/40 focus:outline-none focus:border-primary"
                  autoFocus
                />
                <select
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value)}
                  className="w-full bg-background/50 border border-border/50 rounded px-2 py-1.5 text-sm text-white focus:outline-none focus:border-primary"
                >
                  {ITEM_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <button
                    onClick={() => addItemToChar(char.id, isShared)}
                    className="flex-1 bg-primary hover:bg-primary/80 text-white py-1.5 rounded text-sm font-semibold transition-all"
                  >
                    추가
                  </button>
                  <button
                    onClick={() => {
                      setAddingItemTo(null);
                      setNewItemLabel("");
                    }}
                    className="flex-1 bg-background/70 hover:bg-background text-white py-1.5 rounded text-sm font-semibold transition-all"
                  >
                    취소
                  </button>
                </div>
              </motion.div>
            ) : (
              <button
                onClick={() => setAddingItemTo(char.id)}
                className="w-full p-3 text-primary hover:bg-primary/10 rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <Plus size={16} />
                항목 추가
              </button>
            )}

            {/* 삭제 버튼 */}
            <button
              onClick={() => deleteCharacter(char.id, isShared)}
              className="w-full p-3 text-destructive hover:bg-destructive/10 rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Trash2 size={16} />
              캐릭터 삭제
            </button>
          </motion.div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5 pb-20">
      {/* 페이지 헤더 */}
      <div className="sticky top-0 z-40 bg-gradient-to-b from-background/95 to-background/80 backdrop-blur-md border-b border-border/30 px-4 py-6">
        <div className="container">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-5xl font-bold gradient-text mb-2"
          >
            체크리스트
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="text-white/60"
          >
            캐릭터별 제작 과정을 단계별로 관리하세요
          </motion.p>
        </div>
      </div>

      {/* 탭 */}
      <div className="sticky top-20 z-30 bg-gradient-to-b from-background/90 to-background/70 backdrop-blur-md border-b border-border/20 px-4 py-4 overflow-x-auto">
        <div className="container">
          <div className="flex gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-sm transition-all duration-300 whitespace-nowrap",
                  activeTab === tab.key
                    ? "bg-gradient-to-r from-primary to-primary/80 text-white shadow-lg"
                    : "text-white/60 hover:text-white hover:bg-primary/10"
                )}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 콘텐츠 */}
      <div className="container px-4 py-6">
        {/* 개인 캐릭터 탭 */}
        {activeTab === "personal" && (
          <div className="space-y-4">
            {!showAddChar && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setShowAddChar(true)}
                className="w-full isometric-card p-4 flex items-center justify-center gap-2 text-primary hover:bg-primary/10 transition-colors"
              >
                <Plus size={20} />
                <span className="font-semibold">새 캐릭터 추가</span>
              </motion.button>
            )}

            {/* 캐릭터 추가 폼 */}
            {showAddChar && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="isometric-card p-4 space-y-4"
              >
                <input
                  type="text"
                  placeholder="캐릭터 이름"
                  value={newCharName}
                  onChange={(e) => setNewCharName(e.target.value)}
                  className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-white placeholder-white/40 focus:outline-none focus:border-primary"
                />
                <input
                  type="text"
                  placeholder="작품명 (선택)"
                  value={newCharSeries}
                  onChange={(e) => setNewCharSeries(e.target.value)}
                  className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-white placeholder-white/40 focus:outline-none focus:border-primary"
                />

                {/* 이미지 업로드 */}
                <ImageUploadInput
                  onImageUpload={setNewCharImage}
                  previewImage={newCharImage}
                  onRemoveImage={() => setNewCharImage(undefined)}
                  label="캐릭터 사진 추가"
                />

                <div className="flex gap-2">
                  <button
                    onClick={() => addCharacter(false)}
                    className="flex-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white py-2 rounded-lg font-semibold transition-all"
                  >
                    개인 저장
                  </button>
                  <button
                    onClick={() => addCharacter(true)}
                    className="flex-1 bg-gradient-to-r from-accent to-accent/80 hover:from-accent/90 hover:to-accent/70 text-white py-2 rounded-lg font-semibold transition-all"
                  >
                    공유하기
                  </button>
                  <button
                    onClick={() => {
                      setShowAddChar(false);
                      setNewCharName("");
                      setNewCharSeries("");
                      setNewCharImage(undefined);
                    }}
                    className="flex-1 bg-background/50 hover:bg-background/70 text-white py-2 rounded-lg font-semibold transition-all"
                  >
                    취소
                  </button>
                </div>
              </motion.div>
            )}

            {/* 개인 캐릭터 카드 */}
            {characters.length === 0 && !showAddChar && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="isometric-card p-8 text-center"
              >
                <div className="text-5xl mb-3">🎭</div>
                <p className="text-white/70 font-medium">등록된 캐릭터가 없습니다</p>
              </motion.div>
            )}

            {characters.map((char, idx) => (
              <motion.div
                key={char.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                {renderCharacterCard(char, false)}
              </motion.div>
            ))}
          </div>
        )}

        {/* 공유 캐릭터 탭 */}
        {activeTab === "shared" && (
          <div className="space-y-4">
            {sharedCharacters.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="isometric-card p-8 text-center"
              >
                <div className="text-5xl mb-3">🌐</div>
                <p className="text-white/70 font-medium">공유된 캐릭터가 없습니다</p>
                <p className="text-white/50 text-sm mt-2">다른 사람들이 공유한 캐릭터가 여기에 표시됩니다</p>
              </motion.div>
            ) : (
              sharedCharacters.map((char, idx) => (
                <motion.div
                  key={char.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  {renderCharacterCard(char, true)}
                </motion.div>
              ))
            )}
          </div>
        )}

        {/* 생존 키트 탭 */}
        {activeTab === "survival" && (
          <div className="space-y-4">
            {survivalKit.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.02 }}
                className="isometric-card p-4 flex items-center gap-3 hover:bg-primary/5 transition-colors group"
              >
                <button
                  onClick={() => toggleSurvival(item.id)}
                  className={cn(
                    "w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 transition-all",
                    item.checked
                      ? "bg-gradient-to-r from-primary to-accent"
                      : "border-2 border-border/50 hover:border-primary"
                  )}
                >
                  {item.checked && <Check size={16} className="text-white" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={cn("text-sm font-medium", item.checked ? "line-through text-white/50" : "text-white")}>
                    {item.label}
                  </p>
                  <p className="text-xs text-white/40">{item.category}</p>
                </div>
              </motion.div>
            ))}

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              onClick={resetSurvival}
              className="w-full isometric-card p-4 text-primary hover:bg-primary/10 transition-colors font-semibold"
            >
              초기화
            </motion.button>
          </div>
        )}

        {/* 제작 공정 탭 */}
        {activeTab === "craft" && (
          <div className="space-y-4">
            {!showAddCraft && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setShowAddCraft(true)}
                className="w-full isometric-card p-4 flex items-center justify-center gap-2 text-primary hover:bg-primary/10 transition-colors"
              >
                <Plus size={20} />
                <span className="font-semibold">제작 프로젝트 추가</span>
              </motion.button>
            )}

            {showAddCraft && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="isometric-card p-4 space-y-3"
              >
                <input
                  type="text"
                  placeholder="프로젝트명"
                  value={newCraftName}
                  onChange={(e) => setNewCraftName(e.target.value)}
                  className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-white placeholder-white/40 focus:outline-none focus:border-primary"
                />
                <input
                  type="text"
                  placeholder="캐릭터명"
                  value={newCraftChar}
                  onChange={(e) => setNewCraftChar(e.target.value)}
                  className="w-full bg-background/50 border border-border/50 rounded-lg px-3 py-2 text-white placeholder-white/40 focus:outline-none focus:border-primary"
                />
                <div className="flex gap-2">
                  <button
                    onClick={addCraftProject}
                    className="flex-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white py-2 rounded-lg font-semibold transition-all"
                  >
                    추가
                  </button>
                  <button
                    onClick={() => {
                      setShowAddCraft(false);
                      setNewCraftName("");
                      setNewCraftChar("");
                    }}
                    className="flex-1 bg-background/50 hover:bg-background/70 text-white py-2 rounded-lg font-semibold transition-all"
                  >
                    취소
                  </button>
                </div>
              </motion.div>
            )}

            {craftProjects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="isometric-card p-4 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-white">{project.name}</h3>
                    <p className="text-sm text-white/50">{project.character}</p>
                  </div>
                  <button
                    onClick={() => deleteCraftProject(project.id)}
                    className="text-white/40 hover:text-destructive transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white/70">진행률</span>
                    <span className="text-sm font-bold text-primary">{project.progress}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={project.progress}
                    onChange={(e) => updateCraftProgress(project.id, parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="h-2 bg-background/50 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${project.progress}%` }}
                      transition={{ duration: 0.5 }}
                      className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
