/**
 * FieldPage.tsx — Premium CosAtelier Design System
 * 레퍼런스 뷰어 + 디지털 명함 QR 생성
 */

import { useState, useRef, useEffect } from "react";
import { Plus, Trash2, Image, QrCode, Download, X, ZoomIn, Instagram, Twitter, Youtube, Link, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface ReferenceImage {
  id: string;
  name: string;
  dataUrl: string;
  characterName: string;
  tags: string[];
  createdAt: string;
}

interface SocialLink {
  platform: "instagram" | "twitter" | "youtube" | "custom";
  username: string;
  url: string;
}

interface DigitalCard {
  cosplayerName: string;
  tagline: string;
  socialLinks: SocialLink[];
}

const STORAGE_KEYS = {
  references: "cosatelier_references",
  digitalCard: "cosatelier_digital_card",
};

function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setStoredValue = (newValue: T | ((prev: T) => T)) => {
    setValue((prev) => {
      const next = typeof newValue === "function" ? (newValue as (prev: T) => T)(prev) : newValue;
      localStorage.setItem(key, JSON.stringify(next));
      return next;
    });
  };

  return [value, setStoredValue] as const;
}

const PLATFORM_ICONS: Record<string, React.ReactNode> = {
  instagram: <Instagram size={14} />,
  twitter: <Twitter size={14} />,
  youtube: <Youtube size={14} />,
  custom: <Link size={14} />,
};

const PLATFORM_COLORS: Record<string, string> = {
  instagram: "oklch(0.72 0.18 320)",
  twitter: "oklch(0.65 0.15 200)",
  youtube: "oklch(0.65 0.22 25)",
  custom: "oklch(0.76 0.14 55)",
};

const PLATFORM_PREFIXES: Record<string, string> = {
  instagram: "https://instagram.com/",
  twitter: "https://twitter.com/",
  youtube: "https://youtube.com/@",
  custom: "",
};

// 간단한 QR 코드 생성 (Google Charts API 사용)
function getQRUrl(text: string): string {
  const encoded = encodeURIComponent(text);
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encoded}&bgcolor=1c1c24&color=c9a84c&format=png`;
}

export default function FieldPage() {
  const [activeTab, setActiveTab] = useState<"reference" | "qr">("reference");
  const [references, setReferences] = useLocalStorage<ReferenceImage[]>(STORAGE_KEYS.references, []);
  const [digitalCard, setDigitalCard] = useLocalStorage<DigitalCard>(STORAGE_KEYS.digitalCard, {
    cosplayerName: "",
    tagline: "",
    socialLinks: [],
  });

  const [selectedImage, setSelectedImage] = useState<ReferenceImage | null>(null);
  const [showAddRef, setShowAddRef] = useState(false);
  const [newRefName, setNewRefName] = useState("");
  const [newRefChar, setNewRefChar] = useState("");
  const [newRefDataUrl, setNewRefDataUrl] = useState<string | null>(null);
  const [editingCard, setEditingCard] = useState(false);
  const [tempCard, setTempCard] = useState<DigitalCard>(digitalCard);
  const [newPlatform, setNewPlatform] = useState<"instagram" | "twitter" | "youtube" | "custom">("instagram");
  const [newUsername, setNewUsername] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setNewRefDataUrl(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const addReference = () => {
    if (!newRefName.trim() || !newRefDataUrl) {
      toast.error("이름과 이미지를 모두 입력해주세요");
      return;
    }
    const ref: ReferenceImage = {
      id: Date.now().toString(),
      name: newRefName.trim(),
      dataUrl: newRefDataUrl,
      characterName: newRefChar.trim(),
      tags: [],
      createdAt: new Date().toLocaleDateString("ko-KR"),
    };
    setReferences((prev) => [...prev, ref]);
    setNewRefName("");
    setNewRefChar("");
    setNewRefDataUrl(null);
    setShowAddRef(false);
    toast.success("레퍼런스 이미지가 저장되었습니다");
  };

  const deleteReference = (id: string) => {
    setReferences((prev) => prev.filter((r) => r.id !== id));
    if (selectedImage?.id === id) setSelectedImage(null);
    toast.success("이미지가 삭제되었습니다");
  };

  const saveCard = () => {
    setDigitalCard(tempCard);
    setEditingCard(false);
    toast.success("명함이 저장되었습니다");
  };

  const addSocialLink = () => {
    if (!newUsername.trim()) return;
    const link: SocialLink = {
      platform: newPlatform,
      username: newUsername.trim(),
      url: PLATFORM_PREFIXES[newPlatform] + newUsername.trim(),
    };
    setTempCard((prev) => ({
      ...prev,
      socialLinks: [...prev.socialLinks.filter((l) => l.platform !== newPlatform || newPlatform === "custom"), link],
    }));
    setNewUsername("");
  };

  const removeSocialLink = (platform: string, username: string) => {
    setTempCard((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((l) => !(l.platform === platform && l.username === username)),
    }));
  };

  // QR 코드용 vCard 데이터 생성
  const generateQRData = () => {
    if (!digitalCard.cosplayerName) return "";
    const links = digitalCard.socialLinks.map((l) => l.url).join("\n");
    return `${digitalCard.cosplayerName}\n${digitalCard.tagline}\n${links}`;
  };

  const qrData = generateQRData();

  return (
    <div className="min-h-full bg-gradient-bg-premium">
      {/* 페이지 헤더 */}
      <div className="px-4 pt-6 pb-5 border-b border-border/50">
        <div className="section-number mb-2">03 — FIELD ASSISTANT</div>
        <h1 className="text-4xl font-black" style={{ fontFamily: "'Playfair Display', serif" }}>
          현장 도우미
        </h1>
        <p className="text-base text-readable-secondary mt-3 font-medium">레퍼런스 뷰어와 디지털 명함 QR 생성</p>
      </div>

      {/* 탭 */}
      <div className="px-4 py-4 sticky top-16 z-30 bg-gradient-to-b from-background via-background to-background/80 backdrop-blur-md border-b border-border/30">
        <div className="flex gap-2 p-1.5 rounded-xl bg-muted/40 border border-border/50">
          <button
            onClick={() => setActiveTab("reference")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-all duration-300 uppercase tracking-wide",
              activeTab === "reference" ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-lg scale-105" : "text-muted-foreground hover:text-foreground hover:bg-primary/8"
            )}
          >
            <Image size={13} />
            레퍼런스 뷰어
          </button>
          <button
            onClick={() => setActiveTab("qr")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-all duration-300 uppercase tracking-wide",
              activeTab === "qr" ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-lg scale-105" : "text-muted-foreground hover:text-foreground hover:bg-primary/8"
            )}
          >
            <QrCode size={13} />
            디지털 명함
          </button>
        </div>
      </div>

      {/* 레퍼런스 뷰어 탭 */}
      {activeTab === "reference" && (
        <div className="px-4 space-y-3">
          {/* 오프라인 안내 */}
          <div className="atelier-card p-3 flex items-start gap-2.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 mt-1.5 flex-shrink-0" />
            <p className="text-xs text-readable-muted font-medium">
              저장된 이미지는 <span className="text-foreground font-medium">오프라인에서도</span> 확인 가능합니다. 행사장에서 인터넷 없이도 레퍼런스를 볼 수 있어요.
            </p>
          </div>

          {/* 이미지 그리드 */}
          {references.length === 0 && !showAddRef && (
            <div className="atelier-card p-8 text-center">
              <div className="text-4xl mb-3">🖼️</div>
              <div className="text-sm font-medium text-foreground mb-1">저장된 레퍼런스가 없습니다</div>
              <div className="text-xs text-readable-muted font-medium">캐릭터 설정화나 메이크업 사진을 저장해보세요</div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {references.map((ref) => (
              <div
                key={ref.id}
                className="atelier-card overflow-hidden cursor-pointer group"
                onClick={() => setSelectedImage(ref)}
              >
                <div className="aspect-square overflow-hidden relative">
                  <img
                    src={ref.dataUrl}
                    alt={ref.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteReference(ref.id); }}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/80"
                  >
                    <Trash2 size={11} />
                  </button>
                  <ZoomIn size={16} className="absolute bottom-2 right-2 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="p-2">
                  <div className="text-xs font-medium text-foreground truncate">{ref.name}</div>
                  {ref.characterName && (
                    <div className="text-[10px] text-muted-foreground truncate">{ref.characterName}</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* 이미지 추가 폼 */}
          {showAddRef ? (
            <div className="atelier-card p-4 space-y-3">
              <div className="text-sm font-medium text-foreground">레퍼런스 이미지 추가</div>
              
              {/* 이미지 업로드 */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors",
                  newRefDataUrl ? "border-primary/50" : "border-white/15 hover:border-primary/30"
                )}
              >
                {newRefDataUrl ? (
                  <img src={newRefDataUrl} alt="preview" className="max-h-40 mx-auto rounded-lg object-contain" />
                ) : (
                  <>
                    <Image size={24} className="mx-auto text-muted-foreground mb-2" />
                    <div className="text-xs text-readable-muted font-medium">탭하여 이미지 선택</div>
                  </>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />

              <input
                type="text"
                placeholder="이름 (예: 메이크업 레퍼런스) *"
                value={newRefName}
                onChange={(e) => setNewRefName(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground"
              />
              <input
                type="text"
                placeholder="캐릭터명 (선택)"
                value={newRefChar}
                onChange={(e) => setNewRefChar(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground"
              />
              <div className="flex gap-2">
                <button
                  onClick={addReference}
                  className="flex-1 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  저장
                </button>
                <button
                  onClick={() => { setShowAddRef(false); setNewRefDataUrl(null); }}
                  className="px-4 py-2 rounded-lg bg-muted text-muted-foreground text-sm hover:bg-muted/80 transition-colors"
                >
                  취소
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddRef(true)}
              className="w-full atelier-card p-3.5 flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-primary hover:border-primary/30 transition-all duration-200"
            >
              <Plus size={16} />
              레퍼런스 이미지 추가
            </button>
          )}
        </div>
      )}

      {/* 디지털 명함 탭 */}
      {activeTab === "qr" && (
        <div className="px-4 space-y-3">
          {/* 명함 미리보기 */}
          {!editingCard && (
            <div
              className="rounded-2xl overflow-hidden relative"
              style={{
                background: "linear-gradient(135deg, oklch(0.16 0.01 285), oklch(0.20 0.01 285))",
                border: "1px solid oklch(0.76 0.14 55 / 30%)",
                boxShadow: "0 8px 32px oklch(0 0 0 / 40%), inset 0 1px 0 oklch(1 0 0 / 10%)"
              }}
            >
              {/* 골드 상단 라인 */}
              <div className="h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent" />
              
              <div className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
                    <User size={24} className="text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="text-lg font-bold text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>
                      {digitalCard.cosplayerName || "코스어 이름"}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {digitalCard.tagline || "한 줄 소개"}
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {digitalCard.socialLinks.map((link) => (
                        <div
                          key={`${link.platform}_${link.username}`}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs"
                          style={{
                            background: `${PLATFORM_COLORS[link.platform]}15`,
                            border: `1px solid ${PLATFORM_COLORS[link.platform]}40`,
                            color: PLATFORM_COLORS[link.platform]
                          }}
                        >
                          {PLATFORM_ICONS[link.platform]}
                          <span>@{link.username}</span>
                        </div>
                      ))}
                      {digitalCard.socialLinks.length === 0 && (
                        <span className="text-xs text-readable-muted font-medium">SNS 계정을 추가해주세요</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* QR 코드 */}
                {qrData && (
                  <div className="mt-5 flex justify-center">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <img
                        src={getQRUrl(qrData)}
                        alt="QR Code"
                        className="w-32 h-32 rounded-lg"
                      />
                      <div className="text-center text-[10px] text-muted-foreground mt-2">
                        스캔하여 SNS 확인
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 명함 편집 */}
          {editingCard ? (
            <div className="atelier-card p-4 space-y-3">
              <div className="text-sm font-medium text-foreground">명함 정보 편집</div>
              <input
                type="text"
                placeholder="코스어 이름 *"
                value={tempCard.cosplayerName}
                onChange={(e) => setTempCard((prev) => ({ ...prev, cosplayerName: e.target.value }))}
                className="w-full text-sm px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground"
              />
              <input
                type="text"
                placeholder="한 줄 소개 (예: 판타지 코스프레 전문)"
                value={tempCard.tagline}
                onChange={(e) => setTempCard((prev) => ({ ...prev, tagline: e.target.value }))}
                className="w-full text-sm px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground"
              />

              {/* SNS 링크 */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-muted-foreground">SNS 계정</div>
                {tempCard.socialLinks.map((link) => (
                  <div key={`${link.platform}_${link.username}`} className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `${PLATFORM_COLORS[link.platform]}20`, color: PLATFORM_COLORS[link.platform] }}
                    >
                      {PLATFORM_ICONS[link.platform]}
                    </div>
                    <span className="flex-1 text-xs text-foreground">@{link.username}</span>
                    <button
                      onClick={() => removeSocialLink(link.platform, link.username)}
                      className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}

                <div className="flex gap-2">
                  <select
                    value={newPlatform}
                    onChange={(e) => setNewPlatform(e.target.value as typeof newPlatform)}
                    className="text-xs px-2 py-1.5 rounded-lg border border-white/10 bg-muted/50 text-foreground"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="twitter">X (Twitter)</option>
                    <option value="youtube">YouTube</option>
                    <option value="custom">기타 URL</option>
                  </select>
                  <input
                    type="text"
                    placeholder={newPlatform === "custom" ? "URL 입력" : "아이디 입력"}
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addSocialLink()}
                    className="flex-1 text-xs px-3 py-1.5 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground"
                  />
                  <button
                    onClick={addSocialLink}
                    className="px-3 py-1.5 rounded-lg bg-primary/20 text-primary border border-primary/30 text-xs font-medium hover:bg-primary/30 transition-colors"
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={saveCard}
                  className="flex-1 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  저장
                </button>
                <button
                  onClick={() => { setEditingCard(false); setTempCard(digitalCard); }}
                  className="px-4 py-2 rounded-lg bg-muted text-muted-foreground text-sm hover:bg-muted/80 transition-colors"
                >
                  취소
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => { setEditingCard(true); setTempCard(digitalCard); }}
              className="w-full atelier-card p-3.5 flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-primary hover:border-primary/30 transition-all duration-200"
            >
              <QrCode size={16} />
              명함 정보 편집
            </button>
          )}

          <div className="atelier-card p-3 flex items-start gap-2.5">
            <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
            <p className="text-xs text-readable-muted font-medium">
              QR 코드를 상대방에게 보여주면 SNS 계정을 즉시 교환할 수 있습니다. 행사장에서 명함 대신 사용해보세요.
            </p>
          </div>
        </div>
      )}

      {/* 이미지 전체화면 뷰어 */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col"
          onClick={() => setSelectedImage(null)}
        >
          <div className="flex items-center justify-between p-4" onClick={(e) => e.stopPropagation()}>
            <div>
              <div className="font-medium text-sm text-foreground">{selectedImage.name}</div>
              {selectedImage.characterName && (
                <div className="text-xs text-readable-muted font-medium">{selectedImage.characterName}</div>
              )}
            </div>
            <button
              onClick={() => setSelectedImage(null)}
              className="p-2 rounded-xl bg-white/10 text-foreground hover:bg-white/20 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center p-4">
            <img
              src={selectedImage.dataUrl}
              alt={selectedImage.name}
              className="max-w-full max-h-full object-contain rounded-xl"
            />
          </div>
        </div>
      )}

      <div className="h-4" />
    </div>
  );
}
