/**
 * ShoppingPage.tsx — Premium CosAtelier Design System
 * 국내외 전문몰 링크 + 카테고리 분류 + 초보자 직구 가이드
 */

import { useState } from "react";
import { useFirebaseSync } from "@/hooks/useFirebaseSync";
import { ExternalLink, ChevronDown, ChevronUp, BookOpen, ShoppingBag, Globe, Star, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface Shop {
  name: string;
  url: string;
  description: string;
  tags: string[];
  country: "KR" | "CN" | "US" | "JP";
  recommended?: boolean;
}

interface Category {
  id: string;
  label: string;
  emoji: string;
  color: string;
  shops: Shop[];
}

const CATEGORIES: Category[] = [
  {
    id: "wig",
    label: "가발",
    emoji: "💇",
    color: "oklch(0.72 0.18 320)",
    shops: [
      { name: "앨리스이브", url: "https://www.aliceeve.co.kr", description: "국내 최대 코스프레 가발 전문몰. 다양한 색상과 스타일 보유", tags: ["국내", "가발", "전문몰"], country: "KR", recommended: true },
      { name: "헬로우샵", url: "https://www.helloshop.co.kr", description: "코스프레 가발 및 의상 전문. 합리적인 가격대", tags: ["국내", "가발", "의상"], country: "KR" },
      { name: "Arda Wigs", url: "https://www.ardawigs.com", description: "미국 코스프레 가발 전문 브랜드. 고품질 내열 가발", tags: ["해외", "가발", "고품질"], country: "US", recommended: true },
      { name: "알리익스프레스 (가발)", url: "https://www.aliexpress.com/category/200003655.html", description: "저렴한 가발 다수. 리뷰 확인 필수", tags: ["해외", "가발", "저렴"], country: "CN" },
    ],
  },
  {
    id: "costume",
    label: "의상",
    emoji: "👘",
    color: "oklch(0.76 0.14 55)",
    shops: [
      { name: "앨리스이브 (의상)", url: "https://www.aliceeve.co.kr", description: "코스프레 의상 전문. 캐릭터별 완성 의상 판매", tags: ["국내", "의상"], country: "KR" },
      { name: "알리익스프레스 (의상)", url: "https://www.aliexpress.com/category/200003655.html", description: "다양한 코스프레 의상. 사이즈 차트 확인 필수", tags: ["해외", "의상", "저렴"], country: "CN" },
      { name: "Taobao", url: "https://www.taobao.com", description: "중국 최대 쇼핑몰. 구매대행 서비스 이용 권장", tags: ["해외", "의상", "구매대행"], country: "CN" },
    ],
  },
  {
    id: "props",
    label: "무기 & 소품",
    emoji: "⚔️",
    color: "oklch(0.65 0.15 200)",
    shops: [
      { name: "알리익스프레스 (소품)", url: "https://www.aliexpress.com", description: "무기 소품, 장신구 등 다양한 코스프레 소품", tags: ["해외", "소품", "무기"], country: "CN" },
      { name: "EZ Cosplay", url: "https://www.ezcosplay.com", description: "코스프레 소품 전문 해외몰", tags: ["해외", "소품"], country: "US" },
    ],
  },
  {
    id: "shoes",
    label: "신발",
    emoji: "👠",
    color: "oklch(0.70 0.12 140)",
    shops: [
      { name: "앨리스이브 (신발)", url: "https://www.aliceeve.co.kr", description: "코스프레 전용 신발. 다양한 스타일 보유", tags: ["국내", "신발"], country: "KR" },
      { name: "알리익스프레스 (신발)", url: "https://www.aliexpress.com/category/100002271.html", description: "저렴한 코스프레 신발. 사이즈 변환 필수", tags: ["해외", "신발"], country: "CN" },
    ],
  },
  {
    id: "makeup",
    label: "메이크업",
    emoji: "💄",
    color: "oklch(0.68 0.16 260)",
    shops: [
      { name: "올리브영", url: "https://www.oliveyoung.co.kr", description: "국내 최대 뷰티 편집숍. 코스프레 메이크업 재료 구매 가능", tags: ["국내", "메이크업"], country: "KR" },
      { name: "Mehron", url: "https://www.mehron.com", description: "전문 무대 메이크업 브랜드. 바디페인트, 특수 분장", tags: ["해외", "메이크업", "특수분장"], country: "US", recommended: true },
      { name: "알리익스프레스 (메이크업)", url: "https://www.aliexpress.com", description: "바디페인트, 특수 렌즈 등 코스프레 메이크업 재료", tags: ["해외", "메이크업"], country: "CN" },
    ],
  },
  {
    id: "diy",
    label: "DIY 재료",
    emoji: "🔧",
    color: "oklch(0.74 0.13 90)",
    shops: [
      { name: "다이소", url: "https://www.daiso.co.kr", description: "EVA 폼, 아크릴 물감, 기본 공구 등 저렴하게 구매 가능", tags: ["국내", "재료", "저렴"], country: "KR", recommended: true },
      { name: "알리익스프레스 (재료)", url: "https://www.aliexpress.com", description: "Worbla, EVA 폼, 열가소성 수지 등 전문 재료", tags: ["해외", "재료", "EVA"], country: "CN" },
      { name: "Worbla", url: "https://www.worbla.com", description: "열가소성 수지 전문 브랜드. 갑옷, 소품 제작에 필수", tags: ["해외", "재료", "열가소성"], country: "US" },
      { name: "인터파크 (공구)", url: "https://www.interpark.com", description: "히트건, 드레멜 등 제작 공구 구매", tags: ["국내", "공구"], country: "KR" },
    ],
  },
];

const COUNTRY_FLAGS: Record<string, string> = { KR: "🇰🇷", CN: "🇨🇳", US: "🇺🇸", JP: "🇯🇵" };
const COUNTRY_LABELS: Record<string, string> = { KR: "국내", CN: "중국", US: "미국", JP: "일본" };

const GUIDE_SECTIONS = [
  {
    title: "통관번호 발급 방법",
    emoji: "📋",
    content: `해외 직구 시 반드시 필요한 통관번호(개인통관고유부호)는 관세청 유니패스(unipass.customs.go.kr)에서 무료로 발급받을 수 있습니다.

발급 절차: 관세청 유니패스 접속 → 회원가입 → 개인통관고유부호 신청 → 즉시 발급

발급된 P로 시작하는 12자리 번호를 해외 쇼핑몰 주문 시 입력하면 됩니다.`,
  },
  {
    title: "알리익스프레스 직구 팁",
    emoji: "🛒",
    content: `알리익스프레스는 가장 저렴하게 코스프레 재료를 구매할 수 있는 플랫폼입니다.

주의사항:
- 리뷰와 별점을 반드시 확인하세요 (4.5점 이상 권장)
- 사진 리뷰가 많은 상품을 선택하세요
- 사이즈는 한국 사이즈보다 1~2 사이즈 크게 주문하세요
- 배송 기간은 보통 2~4주 소요됩니다
- 150달러 이하 주문은 관세 면제입니다`,
  },
  {
    title: "가발 선택 가이드",
    emoji: "💇",
    content: `코스프레 가발 선택 시 고려해야 할 사항들입니다.

재질: 내열 가발(히트건 사용 가능)과 일반 가발을 구분하세요.
색상: 모니터 색상과 실제 색상이 다를 수 있으니 리뷰 사진을 참고하세요.
길이: 원하는 캐릭터의 설정화를 기준으로 선택하세요.
관리: 가발 전용 스프레이와 빗을 사용해 관리하세요.

추천 브랜드: Arda Wigs (고품질), 앨리스이브 (국내 접근성)`,
  },
  {
    title: "EVA 폼 소품 제작 입문",
    emoji: "🔨",
    content: `EVA 폼은 코스프레 소품 제작의 기본 재료입니다.

필요 도구: EVA 폼, 히트건, 커터칼, 접착제(E6000), 아크릴 물감, 바니시
기본 과정: 도안 제작 → EVA 폼 재단 → 히트건으로 성형 → 접착 → 도색 → 마감

초보자는 다이소의 저렴한 EVA 폼으로 연습 후, 고밀도 EVA 폼으로 업그레이드하는 것을 추천합니다.`,
  },
];

export default function ShoppingPage() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [expandedGuide, setExpandedGuide] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"shops" | "guide">("shops");

  return (
    <div className="min-h-full bg-gradient-bg-premium">
      {/* 페이지 헤더 */}
      <div className="px-4 pt-6 pb-5 border-b border-border/50">
        <div className="section-number mb-2">02 — SMART SHOPPING</div>
        <h1 className="text-4xl font-black" style={{ fontFamily: "'Playfair Display', serif" }}>
          스마트 쇼핑
        </h1>
        <p className="text-base text-readable-secondary mt-3 font-medium">국내외 전문몰 링크와 구매 가이드를 한 곳에서</p>
      </div>

      {/* 탭 */}
      <div className="px-4 py-4 sticky top-16 z-30 bg-gradient-to-b from-background via-background to-background/80 backdrop-blur-md border-b border-border/30">
        <div className="flex gap-2 p-1.5 rounded-xl bg-muted/40 border border-border/50">
          <button
            onClick={() => setActiveTab("shops")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-all duration-300 uppercase tracking-wide",
              activeTab === "shops" ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-lg scale-105" : "text-muted-foreground hover:text-foreground hover:bg-primary/8"
            )}
          >
            <ShoppingBag size={13} />
            전문몰 링크
          </button>
          <button
            onClick={() => setActiveTab("guide")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-all duration-200",
              activeTab === "guide" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <BookOpen size={13} />
            초보자 가이드
          </button>
        </div>
      </div>

      {/* 전문몰 링크 탭 */}
      {activeTab === "shops" && (
        <div className="px-4 space-y-3">
          {/* 카테고리 필터 */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button
              onClick={() => setActiveCategory(null)}
              className={cn(
                "flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border",
                activeCategory === null
                  ? "bg-primary text-primary-foreground border-primary"
                  : "text-muted-foreground border-white/15 hover:border-white/30"
              )}
            >
              전체
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
                className={cn(
                  "flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border flex items-center gap-1",
                  activeCategory === cat.id
                    ? "text-primary-foreground border-primary"
                    : "text-muted-foreground border-white/15 hover:border-white/30"
                )}
                style={activeCategory === cat.id ? { background: cat.color, borderColor: cat.color } : {}}
              >
                <span>{cat.emoji}</span>
                {cat.label}
              </button>
            ))}
          </div>

          {/* 카테고리별 쇼핑몰 */}
          {CATEGORIES.filter((cat) => !activeCategory || cat.id === activeCategory).map((category) => (
            <div key={category.id} className="atelier-card overflow-hidden">
              <div className="px-4 py-3 border-b border-white/8 flex items-center gap-2">
                <span className="text-lg">{category.emoji}</span>
                <span className="font-semibold text-sm text-foreground">{category.label}</span>
                <span className="text-xs text-muted-foreground ml-auto">{category.shops.length}개</span>
              </div>
              <div className="divide-y divide-white/5">
                {category.shops.map((shop) => (
                  <a
                    key={shop.name}
                    href={shop.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 p-4 hover:bg-white/3 transition-colors group"
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-bold"
                      style={{ background: `${category.color}15`, border: `1px solid ${category.color}30`, color: category.color }}
                    >
                      {COUNTRY_FLAGS[shop.country]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="font-medium text-sm text-foreground">{shop.name}</span>
                        {shop.recommended && (
                          <Star size={10} className="text-primary fill-primary" />
                        )}
                        <span className="text-[10px] text-muted-foreground">{COUNTRY_LABELS[shop.country]}</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{shop.description}</p>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {shop.tags.map((tag) => (
                          <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded bg-muted/60 text-muted-foreground">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <ExternalLink size={13} className="text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-0.5" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 초보자 가이드 탭 */}
      {activeTab === "guide" && (
        <div className="px-4 space-y-3">
          <div className="atelier-card p-3.5 flex items-start gap-3">
            <Info size={16} className="text-primary flex-shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              코스프레 입문자를 위한 쇼핑 가이드입니다. 통관번호 발급부터 재료 선택까지 단계별로 안내합니다.
            </p>
          </div>

          {GUIDE_SECTIONS.map((section, i) => (
            <div key={i} className="atelier-card overflow-hidden">
              <button
                onClick={() => setExpandedGuide(expandedGuide === i ? null : i)}
                className="w-full flex items-center gap-3 p-4 text-left hover:bg-white/3 transition-colors"
              >
                <span className="text-xl">{section.emoji}</span>
                <span className="flex-1 font-medium text-sm text-foreground">{section.title}</span>
                {expandedGuide === i ? (
                  <ChevronUp size={15} className="text-muted-foreground" />
                ) : (
                  <ChevronDown size={15} className="text-muted-foreground" />
                )}
              </button>
              {expandedGuide === i && (
                <div className="px-4 pb-4 border-t border-white/8">
                  <div className="pt-3 text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                    {section.content}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="h-4" />
    </div>
  );
}
