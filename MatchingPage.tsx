/**
 * MatchingPage.tsx — Premium CosAtelier Design System
 * 사진사 & 코스어 매칭 - 분리 등록 및 실시간 채팅
 */

import { useState } from "react";
import { useFirebaseSync } from "@/hooks/useFirebaseSync";
import { Plus, Trash2, Camera, User, Star, MapPin, Calendar, Instagram, Twitter, Phone, X, ChevronDown, ChevronUp, Edit2, Send, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Contact {
  id: string;
  type: "photographer" | "cosplayer";
  name: string;
  nickname: string;
  event: string;
  date: string;
  instagram?: string;
  twitter?: string;
  phone?: string;
  notes: string;
  rating: number;
  photoStatus: "pending" | "received" | "shared";
  tags: string[];
}

interface Message {
  id: string;
  contactId: string;
  sender: "me" | "them";
  text: string;
  timestamp: string;
}

const STORAGE_KEYS = {
  contacts: "cosatelier_contacts",
  messages: "cosatelier_messages",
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

const PHOTO_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: "대기 중", color: "oklch(0.76 0.14 55)" },
  received: { label: "수령 완료", color: "oklch(0.70 0.12 140)" },
  shared: { label: "공유 완료", color: "oklch(0.65 0.15 200)" },
};

const DEFAULT_FORM: Omit<Contact, "id"> = {
  type: "photographer",
  name: "",
  nickname: "",
  event: "",
  date: new Date().toISOString().split("T")[0],
  instagram: "",
  twitter: "",
  phone: "",
  notes: "",
  rating: 0,
  photoStatus: "pending",
  tags: [],
};

export default function MatchingPage() {
  const [contacts, setContacts] = useLocalStorage<Contact[]>(STORAGE_KEYS.contacts, []);
  const [messages, setMessages] = useLocalStorage<Message[]>(STORAGE_KEYS.messages, []);
  const [activeTab, setActiveTab] = useState<"photographer" | "cosplayer">("photographer");
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState<Omit<Contact, "id">>(DEFAULT_FORM);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Contact | null>(null);
  const [selectedContactForChat, setSelectedContactForChat] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState("");

  const filteredContacts = contacts.filter((c) => c.type === activeTab);

  const addContact = () => {
    if (!form.name.trim()) {
      toast.error("이름을 입력해주세요");
      return;
    }
    const newContact: Contact = { ...form, id: Date.now().toString(), type: activeTab };
    setContacts((prev) => [newContact, ...prev]);
    setForm({ ...DEFAULT_FORM, type: activeTab });
    setShowAddForm(false);
    toast.success(`${activeTab === "photographer" ? "사진사" : "코스어"}가 추가되었습니다`);
  };

  const deleteContact = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
    setMessages((prev) => prev.filter((m) => m.contactId !== id));
    if (selectedContactForChat === id) setSelectedContactForChat(null);
    toast.success("삭제되었습니다");
  };

  const updateStatus = (id: string, status: Contact["photoStatus"]) => {
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, photoStatus: status } : c))
    );
    toast.success(`상태가 "${PHOTO_STATUS_LABELS[status].label}"으로 변경되었습니다`);
  };

  const saveEdit = () => {
    if (!editForm) return;
    setContacts((prev) => prev.map((c) => (c.id === editForm.id ? editForm : c)));
    setEditingId(null);
    setEditForm(null);
    toast.success("수정되었습니다");
  };

  const sendMessage = () => {
    if (!messageInput.trim() || !selectedContactForChat) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      contactId: selectedContactForChat,
      sender: "me",
      text: messageInput.trim(),
      timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, newMessage]);
    setMessageInput("");
    toast.success("메시지 전송됨");
  };

  const contactMessages = selectedContactForChat
    ? messages.filter((m) => m.contactId === selectedContactForChat)
    : [];

  const selectedContact = selectedContactForChat
    ? contacts.find((c) => c.id === selectedContactForChat)
    : null;

  const pendingCount = filteredContacts.filter((c) => c.photoStatus === "pending").length;
  const tabLabel = activeTab === "photographer" ? "📷 사진사" : "🎭 코스어";

  return (
    <div className="min-h-full bg-gradient-bg-premium">
      {/* 페이지 헤더 */}
      <div className="px-4 pt-6 pb-5 border-b border-border/50">
        <div className="section-number mb-2">04 — PHOTO MATCHING</div>
        <h1 className="text-4xl font-black" style={{ fontFamily: "'Playfair Display', serif" }}>
          사진사 매칭
        </h1>
        <p className="text-base text-readable-secondary mt-3 font-medium">사진사 & 코스어와 연락하며 협력하세요</p>
      </div>

      {/* 탭 */}
      <div className="px-4 py-4 sticky top-16 z-30 bg-gradient-to-b from-background via-background to-background/80 backdrop-blur-md border-b border-border/30">
        <div className="flex gap-2 p-1.5 rounded-xl bg-muted/40 border border-border/50">
          {(["photographer", "cosplayer"] as const).map((type) => (
            <button
              key={type}
              onClick={() => { setActiveTab(type); setSelectedContactForChat(null); }}
              className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-all duration-300 uppercase tracking-wide",
                activeTab === type ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {type === "photographer" ? <Camera size={13} /> : <User size={13} />}
              {type === "photographer" ? "사진사" : "코스어"}
            </button>
          ))}
        </div>
      </div>

      {/* 채팅 뷰 */}
      {selectedContactForChat && selectedContact ? (
        <div className="px-4 pb-4 space-y-3 h-[calc(100vh-280px)] flex flex-col">
          {/* 채팅 헤더 */}
          <div className="atelier-card p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0",
                  selectedContact.type === "photographer"
                    ? "bg-primary/15 border border-primary/30"
                    : "bg-rose-accent/15 border border-rose-accent/30"
                )}
              >
                {selectedContact.type === "photographer" ? (
                  <Camera size={16} className="text-primary" />
                ) : (
                  <User size={16} className="text-rose" />
                )}
              </div>
              <div>
                <div className="font-semibold text-sm text-foreground">{selectedContact.name}</div>
                {selectedContact.nickname && (
                  <div className="text-[10px] text-muted-foreground">@{selectedContact.nickname}</div>
                )}
              </div>
            </div>
            <button
              onClick={() => setSelectedContactForChat(null)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* 채팅 메시지 */}
          <div className="flex-1 overflow-y-auto space-y-2 atelier-card p-3">
            {contactMessages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-center">
                <div>
                  <MessageCircle size={32} className="text-muted-foreground/30 mx-auto mb-2" />
                  <div className="text-xs text-readable-muted font-medium">아직 메시지가 없습니다</div>
                </div>
              </div>
            ) : (
              contactMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex gap-2",
                    msg.sender === "me" ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-xs px-3 py-2 rounded-lg text-xs leading-relaxed",
                      msg.sender === "me"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    )}
                  >
                    <div>{msg.text}</div>
                    <div className={cn(
                      "text-[9px] mt-1",
                      msg.sender === "me" ? "text-primary-foreground/70" : "text-muted-foreground"
                    )}>
                      {msg.timestamp}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* 메시지 입력 */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="메시지 입력..."
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              className="flex-1 text-xs px-3 py-2.5 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground"
            />
            <button
              onClick={sendMessage}
              className="px-3 py-2.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center gap-1.5"
            >
              <Send size={13} />
            </button>
          </div>

          {/* 연락처 정보 */}
          <div className="atelier-card p-3 text-xs space-y-1.5">
            <div className="font-medium text-foreground mb-2">연락처 정보</div>
            {selectedContact.phone && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone size={12} />
                {selectedContact.phone}
              </div>
            )}
            {selectedContact.instagram && (
              <a
                href={`https://instagram.com/${selectedContact.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-primary hover:underline"
              >
                <Instagram size={12} />
                @{selectedContact.instagram}
              </a>
            )}
            {selectedContact.twitter && (
              <a
                href={`https://twitter.com/${selectedContact.twitter}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-primary hover:underline"
              >
                <Twitter size={12} />
                @{selectedContact.twitter}
              </a>
            )}
          </div>
        </div>
      ) : (
        /* 연락처 목록 뷰 */
        <div className="px-4 space-y-2">
          {/* 요약 카드 */}
          <div className="atelier-card p-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-foreground">{tabLabel}</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {filteredContacts.length}명 등록 · {pendingCount}명 대기 중
              </div>
            </div>
          </div>

          {filteredContacts.length === 0 && !showAddForm && (
            <div className="atelier-card p-8 text-center">
              <div className="text-4xl mb-3">{activeTab === "photographer" ? "📷" : "🎭"}</div>
              <div className="text-sm font-medium text-foreground mb-1">등록된 {tabLabel}이 없습니다</div>
              <div className="text-xs text-readable-muted font-medium">아래 버튼으로 등록해보세요</div>
            </div>
          )}

          {filteredContacts.map((contact) => {
            const isExpanded = expandedId === contact.id;
            const isEditing = editingId === contact.id;
            const statusInfo = PHOTO_STATUS_LABELS[contact.photoStatus];

            return (
              <div key={contact.id} className="atelier-card overflow-hidden">
                {/* 카드 헤더 */}
                <div className="p-4 cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : contact.id)}>
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                        contact.type === "photographer"
                          ? "bg-primary/15 border border-primary/30"
                          : "bg-rose-accent/15 border border-rose-accent/30"
                      )}
                    >
                      {contact.type === "photographer" ? (
                        <Camera size={18} className="text-primary" />
                      ) : (
                        <User size={18} className="text-rose" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-foreground">{contact.name}</span>
                        {contact.nickname && (
                          <span className="text-[10px] text-muted-foreground">@{contact.nickname}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                          <MapPin size={9} />
                          {contact.event || "행사 미입력"}
                        </span>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                          <Calendar size={9} />
                          {contact.date}
                        </span>
                      </div>
                      {contact.rating > 0 && (
                        <div className="flex gap-0.5 mt-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={10}
                              className={star <= contact.rating ? "text-primary fill-primary" : "text-muted-foreground/30"}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="text-[9px] px-2 py-0.5 rounded-full font-medium"
                        style={{
                          background: `${statusInfo.color}15`,
                          border: `1px solid ${statusInfo.color}40`,
                          color: statusInfo.color
                        }}
                      >
                        {statusInfo.label}
                      </span>
                      {isExpanded ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
                    </div>
                  </div>
                </div>

                {/* 확장 상세 */}
                {isExpanded && !isEditing && (
                  <div className="border-t border-white/8 px-4 py-3 space-y-3">
                    {/* SNS 링크 */}
                    <div className="flex flex-wrap gap-2">
                      {contact.instagram && (
                        <a
                          href={`https://instagram.com/${contact.instagram}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs"
                          style={{ background: "oklch(0.72 0.18 320 / 15%)", border: "1px solid oklch(0.72 0.18 320 / 40%)", color: "oklch(0.72 0.18 320)" }}
                        >
                          <Instagram size={11} />
                          @{contact.instagram}
                        </a>
                      )}
                      {contact.twitter && (
                        <a
                          href={`https://twitter.com/${contact.twitter}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs"
                          style={{ background: "oklch(0.65 0.15 200 / 15%)", border: "1px solid oklch(0.65 0.15 200 / 40%)", color: "oklch(0.65 0.15 200)" }}
                        >
                          <Twitter size={11} />
                          @{contact.twitter}
                        </a>
                      )}
                      {contact.phone && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs"
                          style={{ background: "oklch(0.70 0.12 140 / 15%)", border: "1px solid oklch(0.70 0.12 140 / 40%)", color: "oklch(0.70 0.12 140)" }}
                        >
                          <Phone size={11} />
                          {contact.phone}
                        </div>
                      )}
                    </div>

                    {contact.notes && (
                      <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-2.5 leading-relaxed">
                        {contact.notes}
                      </div>
                    )}

                    {/* 사진 상태 변경 */}
                    <div>
                      <div className="text-[10px] text-muted-foreground mb-1.5">사진 수령 상태</div>
                      <div className="flex gap-1.5">
                        {(["pending", "received", "shared"] as const).map((status) => (
                          <button
                            key={status}
                            onClick={() => updateStatus(contact.id, status)}
                            className={cn(
                              "px-2.5 py-1 rounded-full text-[10px] font-medium transition-all border",
                              contact.photoStatus === status
                                ? "text-background font-semibold"
                                : "text-muted-foreground border-white/15 hover:border-white/30"
                            )}
                            style={contact.photoStatus === status ? {
                              background: PHOTO_STATUS_LABELS[status].color,
                              borderColor: PHOTO_STATUS_LABELS[status].color
                            } : {}}
                          >
                            {PHOTO_STATUS_LABELS[status].label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 액션 버튼 */}
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => setSelectedContactForChat(contact.id)}
                        className="flex-1 py-1.5 rounded-lg bg-primary/20 text-primary text-xs flex items-center justify-center gap-1.5 hover:bg-primary/30 transition-colors"
                      >
                        <MessageCircle size={11} />
                        채팅
                      </button>
                      <button
                        onClick={() => { setEditingId(contact.id); setEditForm({ ...contact }); }}
                        className="flex-1 py-1.5 rounded-lg bg-muted text-muted-foreground text-xs flex items-center justify-center gap-1.5 hover:bg-muted/80 transition-colors"
                      >
                        <Edit2 size={11} />
                        수정
                      </button>
                      <button
                        onClick={() => deleteContact(contact.id)}
                        className="flex-1 py-1.5 rounded-lg bg-destructive/10 text-destructive text-xs flex items-center justify-center gap-1.5 hover:bg-destructive/20 transition-colors"
                      >
                        <Trash2 size={11} />
                        삭제
                      </button>
                    </div>
                  </div>
                )}

                {/* 편집 폼 */}
                {isEditing && editForm && (
                  <div className="border-t border-white/8 px-4 py-3 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" placeholder="이름 *" value={editForm.name}
                        onChange={(e) => setEditForm((p) => p && ({ ...p, name: e.target.value }))}
                        className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground" />
                      <input type="text" placeholder="닉네임" value={editForm.nickname}
                        onChange={(e) => setEditForm((p) => p && ({ ...p, nickname: e.target.value }))}
                        className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" placeholder="행사명" value={editForm.event}
                        onChange={(e) => setEditForm((p) => p && ({ ...p, event: e.target.value }))}
                        className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground" />
                      <input type="date" value={editForm.date}
                        onChange={(e) => setEditForm((p) => p && ({ ...p, date: e.target.value }))}
                        className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" placeholder="Instagram ID" value={editForm.instagram || ""}
                        onChange={(e) => setEditForm((p) => p && ({ ...p, instagram: e.target.value }))}
                        className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground" />
                      <input type="text" placeholder="X (Twitter) ID" value={editForm.twitter || ""}
                        onChange={(e) => setEditForm((p) => p && ({ ...p, twitter: e.target.value }))}
                        className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground" />
                    </div>
                    <input type="tel" placeholder="전화번호 (선택)" value={editForm.phone || ""}
                      onChange={(e) => setEditForm((p) => p && ({ ...p, phone: e.target.value }))}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground" />
                    <textarea placeholder="메모" value={editForm.notes}
                      onChange={(e) => setEditForm((p) => p && ({ ...p, notes: e.target.value }))}
                      rows={2}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground resize-none" />
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-muted-foreground">별점</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button key={star} onClick={() => setEditForm((p) => p && ({ ...p, rating: star }))}>
                            <Star size={16} className={star <= (editForm.rating || 0) ? "text-primary fill-primary" : "text-muted-foreground/30"} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={saveEdit} className="flex-1 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors">저장</button>
                      <button onClick={() => { setEditingId(null); setEditForm(null); }} className="px-4 py-1.5 rounded-lg bg-muted text-muted-foreground text-xs hover:bg-muted/80 transition-colors">취소</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* 추가 폼 */}
          {showAddForm ? (
            <div className="atelier-card p-4 space-y-2.5">
              <div className="text-sm font-medium text-foreground">새 {tabLabel} 등록</div>

              <div className="grid grid-cols-2 gap-2">
                <input type="text" placeholder="이름 *" value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground"
                  autoFocus />
                <input type="text" placeholder="닉네임" value={form.nickname}
                  onChange={(e) => setForm((p) => ({ ...p, nickname: e.target.value }))}
                  className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" placeholder="행사명" value={form.event}
                  onChange={(e) => setForm((p) => ({ ...p, event: e.target.value }))}
                  className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground" />
                <input type="date" value={form.date}
                  onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                  className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" placeholder="Instagram ID" value={form.instagram || ""}
                  onChange={(e) => setForm((p) => ({ ...p, instagram: e.target.value }))}
                  className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground" />
                <input type="text" placeholder="X (Twitter) ID" value={form.twitter || ""}
                  onChange={(e) => setForm((p) => ({ ...p, twitter: e.target.value }))}
                  className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground" />
              </div>
              <input type="tel" placeholder="전화번호 (선택)" value={form.phone || ""}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground" />
              <textarea placeholder="메모 (예: 판타지 장르 전문, 원본 파일 공유 예정)" value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                rows={2}
                className="w-full text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground resize-none" />

              <div className="flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground">별점</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} onClick={() => setForm((p) => ({ ...p, rating: star }))}>
                      <Star size={16} className={star <= form.rating ? "text-primary fill-primary" : "text-muted-foreground/30"} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button onClick={addContact} className="flex-1 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">등록</button>
                <button onClick={() => { setShowAddForm(false); setForm({ ...DEFAULT_FORM, type: activeTab }); }} className="px-4 py-2 rounded-lg bg-muted text-muted-foreground text-sm hover:bg-muted/80 transition-colors">취소</button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full atelier-card p-3.5 flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-primary hover:border-primary/30 transition-all duration-200"
            >
              <Plus size={16} />
              {tabLabel} 등록
            </button>
          )}
        </div>
      )}

      <div className="h-4" />
    </div>
  );
}
