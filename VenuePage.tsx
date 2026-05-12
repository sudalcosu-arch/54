/**
 * VenuePage.tsx — Premium CosAtelier Design System
 * 행사장 편의시설 지도 - 네이버 지도 API 연동
 * 한국 주요 코스프레 행사 데이터 포함
 * 편의시설 필터 & GPS 기능 포함
 */

import { useState, useEffect, useRef } from "react";
import { MapPin, Plus, Trash2, Filter, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Facility {
  id: string;
  name: string;
  type: string;
  lat: number;
  lng: number;
  description: string;
  floor?: string;
  createdAt: string;
}

interface Venue {
  id: string;
  name: string;
  lat: number;
  lng: number;
  facilities: Facility[];
  address?: string;
  date?: string;
  eventName?: string;
}

interface UserLocation {
  lat: number;
  lng: number;
}

const FACILITY_TYPES: Record<string, { label: string; icon: string; color: string }> = {
  restroom: { label: "화장실", icon: "🚻", color: "oklch(0.70 0.12 140)" },
  trash: { label: "쓰레기통", icon: "🗑️", color: "oklch(0.65 0.15 200)" },
  convenience: { label: "편의점", icon: "🏪", color: "oklch(0.72 0.18 320)" },
  water: { label: "음수대", icon: "💧", color: "oklch(0.76 0.14 55)" },
  medical: { label: "의료실", icon: "🏥", color: "oklch(0.60 0.15 10)" },
  storage: { label: "짐보관소", icon: "📦", color: "oklch(0.68 0.14 70)" },
  other: { label: "기타", icon: "📍", color: "oklch(0.75 0.10 200)" },
};

// 한국 주요 코스프레 행사 데이터
const DEFAULT_VENUES: Venue[] = [
  // 코믹월드 행사
  {
    id: "cw-busan-333",
    name: "코믹월드 333 부산",
    lat: 35.1796,
    lng: 129.1312,
    address: "부산 해운대구 해운대로 45 (BEXCO)",
    date: "2026-05-16 ~ 2026-05-17",
    eventName: "코믹월드 333 부산",
    facilities: [
      { id: "cw-busan-rest1", name: "1층 화장실", type: "restroom", lat: 35.1796, lng: 129.1312, description: "남녀 분리", floor: "1", createdAt: "2026-05-11" },
      { id: "cw-busan-rest2", name: "2층 화장실", type: "restroom", lat: 35.1798, lng: 129.1314, description: "남녀 분리", floor: "2", createdAt: "2026-05-11" },
      { id: "cw-busan-conv", name: "편의점", type: "convenience", lat: 35.1795, lng: 129.1311, description: "CU, GS25", floor: "1", createdAt: "2026-05-11" },
      { id: "cw-busan-water", name: "음수대", type: "water", lat: 35.1797, lng: 129.1313, description: "각 층 배치", createdAt: "2026-05-11" },
    ],
  },
  {
    id: "cw-summer-334",
    name: "코믹월드 SUMMER 2026",
    lat: 37.6114,
    lng: 126.7407,
    address: "경기 고양시 일산동구 킨텍스로 217 (KINTEX)",
    date: "2026-07-18 ~ 2026-07-19",
    eventName: "코믹월드 SUMMER 2026",
    facilities: [
      { id: "cw-summer-rest1", name: "1전시장 화장실", type: "restroom", lat: 37.6114, lng: 126.7407, description: "남녀 분리, 휠체어 접근 가능", floor: "1", createdAt: "2026-05-11" },
      { id: "cw-summer-rest2", name: "2전시장 화장실", type: "restroom", lat: 37.6116, lng: 126.7409, description: "남녀 분리", floor: "1", createdAt: "2026-05-11" },
      { id: "cw-summer-conv", name: "편의점", type: "convenience", lat: 37.6115, lng: 126.7408, description: "CU, GS25", floor: "1", createdAt: "2026-05-11" },
      { id: "cw-summer-medical", name: "의료실", type: "medical", lat: 37.6113, lng: 126.7406, description: "응급처치 가능", floor: "1", createdAt: "2026-05-11" },
      { id: "cw-summer-storage", name: "짐보관소", type: "storage", lat: 37.6117, lng: 126.7410, description: "유료 보관", floor: "1", createdAt: "2026-05-11" },
    ],
  },
  {
    id: "cw-335",
    name: "코믹월드 335 일산",
    lat: 37.6114,
    lng: 126.7407,
    address: "경기 고양시 일산동구 킨텍스로 217 (KINTEX)",
    date: "2026-08-15 ~ 2026-08-16",
    eventName: "코믹월드 335",
    facilities: [
      { id: "cw-335-rest", name: "화장실", type: "restroom", lat: 37.6114, lng: 126.7407, description: "남녀 분리", createdAt: "2026-05-11" },
      { id: "cw-335-conv", name: "편의점", type: "convenience", lat: 37.6115, lng: 126.7408, description: "GS25", createdAt: "2026-05-11" },
      { id: "cw-335-water", name: "음수대", type: "water", lat: 37.6113, lng: 126.7406, description: "여러 곳 배치", createdAt: "2026-05-11" },
    ],
  },
  {
    id: "cw-336",
    name: "코믹월드 336 일산",
    lat: 37.6114,
    lng: 126.7407,
    address: "경기 고양시 일산동구 킨텍스로 217 (KINTEX)",
    date: "2026-09-12 ~ 2026-09-13",
    eventName: "코믹월드 336",
    facilities: [
      { id: "cw-336-rest", name: "화장실", type: "restroom", lat: 37.6114, lng: 126.7407, description: "남녀 분리", createdAt: "2026-05-11" },
      { id: "cw-336-conv", name: "편의점", type: "convenience", lat: 37.6115, lng: 126.7408, description: "GS25", createdAt: "2026-05-11" },
    ],
  },

  // 코스앤코믹 페스티벌
  {
    id: "coco-90",
    name: "제90회 코스앤코믹 페스티벌",
    lat: 37.2636,
    lng: 127.0948,
    address: "경기 과천시 서울랜드로 120 (서울랜드)",
    date: "2026-05-16 ~ 2026-05-17",
    eventName: "코스앤코믹 페스티벌",
    facilities: [
      { id: "coco-90-rest", name: "화장실", type: "restroom", lat: 37.2636, lng: 127.0948, description: "남녀 분리, 여러 곳 배치", createdAt: "2026-05-11" },
      { id: "coco-90-conv", name: "편의점", type: "convenience", lat: 37.2635, lng: 127.0947, description: "GS25", createdAt: "2026-05-11" },
      { id: "coco-90-water", name: "음수대", type: "water", lat: 37.2637, lng: 127.0949, description: "여러 곳 배치", createdAt: "2026-05-11" },
      { id: "coco-90-medical", name: "의료실", type: "medical", lat: 37.2634, lng: 127.0946, description: "응급처치 가능", createdAt: "2026-05-11" },
    ],
  },
  {
    id: "coco-91",
    name: "제91회 코스앤코믹 페스티벌",
    lat: 37.2636,
    lng: 127.0948,
    address: "경기 과천시 서울랜드로 120 (서울랜드)",
    date: "2026-06-27 ~ 2026-06-28",
    eventName: "코스앤코믹 페스티벌",
    facilities: [
      { id: "coco-91-rest", name: "화장실", type: "restroom", lat: 37.2636, lng: 127.0948, description: "남녀 분리", createdAt: "2026-05-11" },
      { id: "coco-91-conv", name: "편의점", type: "convenience", lat: 37.2635, lng: 127.0947, description: "GS25", createdAt: "2026-05-11" },
    ],
  },

  // 디. 페스타
  {
    id: "d-festa-34",
    name: "제34회 디. 페스타",
    lat: 37.4979,
    lng: 127.0276,
    address: "서울 동작구 상도로34나길 12 (양재 aT센터)",
    date: "2026-07-25 ~ 2026-07-26",
    eventName: "디. 페스타",
    facilities: [
      { id: "d-festa-34-rest", name: "화장실", type: "restroom", lat: 37.4979, lng: 127.0276, description: "남녀 분리", createdAt: "2026-05-11" },
      { id: "d-festa-34-conv", name: "편의점", type: "convenience", lat: 37.4978, lng: 127.0275, description: "CU", createdAt: "2026-05-11" },
      { id: "d-festa-34-water", name: "음수대", type: "water", lat: 37.4980, lng: 127.0277, description: "1층 배치", createdAt: "2026-05-11" },
    ],
  },
  {
    id: "d-festa-35",
    name: "제35회 디. 페스타",
    lat: 37.4979,
    lng: 127.0276,
    address: "서울 동작구 상도로34나길 12 (양재 aT센터)",
    date: "2026-10-03 ~ 2026-10-04",
    eventName: "디. 페스타",
    facilities: [
      { id: "d-festa-35-rest", name: "화장실", type: "restroom", lat: 37.4979, lng: 127.0276, description: "남녀 분리", createdAt: "2026-05-11" },
      { id: "d-festa-35-conv", name: "편의점", type: "convenience", lat: 37.4978, lng: 127.0275, description: "CU", createdAt: "2026-05-11" },
    ],
  },

  // 판타지아대구페스타
  {
    id: "fantasia-daegu",
    name: "판타지아대구페스타 - 코스믹 퍼레이드",
    lat: 35.8714,
    lng: 128.6014,
    address: "대구 북구 엑스코로 10 (EXCO)",
    date: "2026-05-08 ~ 2026-05-17",
    eventName: "판타지아대구페스타",
    facilities: [
      { id: "fantasia-rest", name: "화장실", type: "restroom", lat: 35.8714, lng: 128.6014, description: "남녀 분리", createdAt: "2026-05-11" },
      { id: "fantasia-conv", name: "편의점", type: "convenience", lat: 35.8713, lng: 128.6013, description: "GS25", createdAt: "2026-05-11" },
      { id: "fantasia-water", name: "음수대", type: "water", lat: 35.8715, lng: 128.6015, description: "1층 배치", createdAt: "2026-05-11" },
      { id: "fantasia-medical", name: "의료실", type: "medical", lat: 35.8712, lng: 128.6012, description: "응급처치 가능", createdAt: "2026-05-11" },
    ],
  },

  // 원더페스티벌 코리아
  {
    id: "wonfes-korea",
    name: "원더페스티벌 2025 코리아",
    lat: 37.6114,
    lng: 126.7407,
    address: "경기 고양시 일산동구 킨텍스로 217 (KINTEX)",
    date: "2025-08-02 ~ 2025-08-03",
    eventName: "원더페스티벌 코리아",
    facilities: [
      { id: "wonfes-rest", name: "화장실", type: "restroom", lat: 37.6114, lng: 126.7407, description: "남녀 분리", createdAt: "2026-05-11" },
      { id: "wonfes-conv", name: "편의점", type: "convenience", lat: 37.6115, lng: 126.7408, description: "GS25", createdAt: "2026-05-11" },
      { id: "wonfes-water", name: "음수대", type: "water", lat: 37.6113, lng: 126.7406, description: "여러 곳 배치", createdAt: "2026-05-11" },
    ],
  },

  // Anime X Game Festival
  {
    id: "agf-2025",
    name: "Anime X Game Festival 2025",
    lat: 37.6114,
    lng: 126.7407,
    address: "경기 고양시 일산동구 킨텍스로 217 (KINTEX)",
    date: "2025-12-05 ~ 2025-12-06",
    eventName: "Anime X Game Festival",
    facilities: [
      { id: "agf-rest", name: "화장실", type: "restroom", lat: 37.6114, lng: 126.7407, description: "남녀 분리", createdAt: "2026-05-11" },
      { id: "agf-conv", name: "편의점", type: "convenience", lat: 37.6115, lng: 126.7408, description: "CU, GS25", createdAt: "2026-05-11" },
      { id: "agf-medical", name: "의료실", type: "medical", lat: 37.6113, lng: 126.7406, description: "응급처치 가능", createdAt: "2026-05-11" },
    ],
  },

  // 부천 국제만화축제
  {
    id: "bucheon-gicof",
    name: "부천 국제만화축제 & 경기국제코스프레페스티벌",
    lat: 37.5031,
    lng: 126.7664,
    address: "경기 부천시 원미구 부천로 74",
    date: "2024-10-03 ~ 2024-10-06",
    eventName: "경기국제코스프레페스티벌",
    facilities: [
      { id: "bucheon-rest", name: "화장실", type: "restroom", lat: 37.5031, lng: 126.7664, description: "남녀 분리", createdAt: "2026-05-11" },
      { id: "bucheon-conv", name: "편의점", type: "convenience", lat: 37.5030, lng: 126.7663, description: "CU", createdAt: "2026-05-11" },
      { id: "bucheon-water", name: "음수대", type: "water", lat: 37.5032, lng: 126.7665, description: "1층 배치", createdAt: "2026-05-11" },
    ],
  },

  // 이월드 할로윈 코스튬파티
  {
    id: "eworld-halloween",
    name: "이월드 할로윈 코스튬파티",
    lat: 35.8714,
    lng: 128.6014,
    address: "대구 달서구 두류공원로 1155 (이월드)",
    date: "2024-10-17 ~ 2024-10-27",
    eventName: "이월드 할로윈 코스튬파티",
    facilities: [
      { id: "eworld-rest", name: "화장실", type: "restroom", lat: 35.8714, lng: 128.6014, description: "남녀 분리, 여러 곳 배치", createdAt: "2026-05-11" },
      { id: "eworld-conv", name: "편의점", type: "convenience", lat: 35.8713, lng: 128.6013, description: "GS25", createdAt: "2026-05-11" },
      { id: "eworld-water", name: "음수대", type: "water", lat: 35.8715, lng: 128.6015, description: "여러 곳 배치", createdAt: "2026-05-11" },
    ],
  },
];

const STORAGE_KEYS = {
  venues: "cosatelier_venues",
  filters: "cosatelier_filters",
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

export default function VenuePage() {
  const [venues, setVenues] = useLocalStorage<Venue[]>(STORAGE_KEYS.venues, DEFAULT_VENUES);
  const [selectedVenue, setSelectedVenue] = useState<string | null>(venues[0]?.id || null);
  const [showAddFacility, setShowAddFacility] = useState(false);
  const [newFacilityName, setNewFacilityName] = useState("");
  const [newFacilityType, setNewFacilityType] = useState("restroom");
  const [newFacilityDesc, setNewFacilityDesc] = useState("");
  const [newFacilityFloor, setNewFacilityFloor] = useState("");
  const [newFacilityLat, setNewFacilityLat] = useState("");
  const [newFacilityLng, setNewFacilityLng] = useState("");
  const [enabledFilters, setEnabledFilters] = useLocalStorage<Record<string, boolean>>(
    STORAGE_KEYS.filters,
    Object.keys(FACILITY_TYPES).reduce((acc, key) => ({ ...acc, [key]: true }), {})
  );
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const userMarkerRef = useRef<any>(null);

  const currentVenue = venues.find((v) => v.id === selectedVenue);

  // GPS 위치 가져오기
  const handleGetLocation = () => {
    setIsLocating(true);
    if (!navigator.geolocation) {
      toast.error("이 브라우저는 GPS를 지원하지 않습니다");
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setIsLocating(false);
        toast.success("현재 위치를 찾았습니다");
      },
      (error) => {
        setIsLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          toast.error("위치 접근 권한이 거부되었습니다");
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          toast.error("위치 정보를 사용할 수 없습니다");
        } else {
          toast.error("위치를 가져올 수 없습니다");
        }
      }
    );
  };

  // 네이버 지도 초기화
  useEffect(() => {
    if (!currentVenue || !mapRef.current) return;

    const initMap = () => {
      const naver = (window as any).naver;
      if (!naver?.maps?.LatLng) return;

      const location = new naver.maps.LatLng(currentVenue.lat, currentVenue.lng);

      mapInstanceRef.current = new naver.maps.Map(mapRef.current, {
        center: location,
        zoom: 16,
        mapTypeControl: true,
        zoomControl: true,
        scaleControl: true,
      });

      // 기존 마커 제거
      markersRef.current.forEach((marker) => marker.setMap(null));
      markersRef.current = [];
      if (userMarkerRef.current) {
        userMarkerRef.current.setMap(null);
        userMarkerRef.current = null;
      }

      // 행사장 마커
      const venueMarker = new naver.maps.Marker({
        position: location,
        map: mapInstanceRef.current,
        title: currentVenue.name,
        icon: {
          content: `<div style="background: oklch(0.76 0.14 55); color: white; padding: 8px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; white-space: nowrap; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">${currentVenue.name}</div>`,
          anchor: new naver.maps.Point(50, 40),
        },
      });
      markersRef.current.push(venueMarker);

      // 편의시설 마커 (필터 적용)
      currentVenue.facilities.forEach((facility) => {
        if (!enabledFilters[facility.type]) return;

        const facilityLocation = new naver.maps.LatLng(facility.lat, facility.lng);
        const facilityInfo = FACILITY_TYPES[facility.type] || FACILITY_TYPES.other;

        const marker = new naver.maps.Marker({
          position: facilityLocation,
          map: mapInstanceRef.current,
          title: facility.name,
          icon: {
            content: `<div style="background: ${facilityInfo.color}; color: white; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">${facilityInfo.icon}</div>`,
            anchor: new naver.maps.Point(18, 18),
          },
        });

        const infoWindow = new naver.maps.InfoWindow({
          content: `<div style="padding: 12px; background: #1c1c24; color: #e5e5e5; border-radius: 8px; font-size: 12px; min-width: 150px;">
            <div style="font-weight: bold; margin-bottom: 4px;">${facility.name}</div>
            <div style="color: #999; margin-bottom: 4px;">${facilityInfo.label}</div>
            ${facility.floor ? `<div style="color: #999; margin-bottom: 4px;">${facility.floor}층</div>` : ""}
            ${facility.description ? `<div style="color: #bbb; margin-top: 8px;">${facility.description}</div>` : ""}
          </div>`,
        });

        naver.maps.Event.addListener(marker, "click", () => {
          infoWindow.open(mapInstanceRef.current, marker);
        });

        markersRef.current.push(marker);
      });

      // 사용자 위치 마커
      if (userLocation) {
        const userPos = new naver.maps.LatLng(userLocation.lat, userLocation.lng);
        userMarkerRef.current = new naver.maps.Marker({
          position: userPos,
          map: mapInstanceRef.current,
          title: "현재 위치",
          icon: {
            content: `<div style="background: oklch(0.60 0.20 260); color: white; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.3); border: 3px solid white;">📍</div>`,
            anchor: new naver.maps.Point(20, 20),
          },
        });
      }
    };

    const naver = (window as any).naver;
    if (naver?.maps?.LatLng) {
      initMap();
    } else {
      const script = document.createElement("script");
      script.src = "https://openapi.map.naver.com/openapi/v3/maps.js?ncpClientId=YOUR_CLIENT_ID";
      script.async = true;
      script.onload = initMap;
      document.head.appendChild(script);
    }
  }, [currentVenue, enabledFilters, userLocation]);

  const addFacility = () => {
    if (!selectedVenue || !newFacilityName.trim() || !newFacilityLat || !newFacilityLng) {
      toast.error("편의시설 정보를 모두 입력해주세요");
      return;
    }

    const newFacility: Facility = {
      id: Date.now().toString(),
      name: newFacilityName.trim(),
      type: newFacilityType,
      lat: parseFloat(newFacilityLat),
      lng: parseFloat(newFacilityLng),
      description: newFacilityDesc.trim(),
      floor: newFacilityFloor.trim() || undefined,
      createdAt: new Date().toLocaleDateString("ko-KR"),
    };

    setVenues((prev) =>
      prev.map((v) =>
        v.id === selectedVenue
          ? { ...v, facilities: [...v.facilities, newFacility] }
          : v
      )
    );

    setNewFacilityName("");
    setNewFacilityType("restroom");
    setNewFacilityDesc("");
    setNewFacilityFloor("");
    setNewFacilityLat("");
    setNewFacilityLng("");
    setShowAddFacility(false);
    toast.success("편의시설이 추가되었습니다");
  };

  const deleteFacility = (facilityId: string) => {
    if (!selectedVenue) return;
    setVenues((prev) =>
      prev.map((v) =>
        v.id === selectedVenue
          ? { ...v, facilities: v.facilities.filter((f) => f.id !== facilityId) }
          : v
      )
    );
    toast.success("삭제되었습니다");
  };

  const toggleFilter = (type: string) => {
    setEnabledFilters((prev) => ({
      ...prev,
      [type]: !prev[type],
    }));
  };

  return (
    <div className="min-h-full bg-gradient-bg-premium">
      {/* 페이지 헤더 */}
      <div className="px-4 pt-6 pb-5 border-b border-border/50">
        <div className="section-number mb-2">05 — VENUE MAP</div>
        <h1 className="text-4xl font-black" style={{ fontFamily: "'Playfair Display', serif" }}>
          행사장 지도
        </h1>
        <p className="text-base text-readable-secondary mt-3 font-medium">편의시설 위치를 한눈에 확인하세요</p>
      </div>

      {/* 행사장 선택 */}
      <div className="px-4 mb-4 space-y-2">
        <div className="text-xs text-muted-foreground mb-2">한국 주요 코스프레 행사</div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {venues.map((venue) => (
            <button
              key={venue.id}
              onClick={() => setSelectedVenue(venue.id)}
              className={cn(
                "flex-shrink-0 px-3 py-2 rounded-lg text-xs font-medium transition-all border whitespace-nowrap",
                selectedVenue === venue.id
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted text-muted-foreground border-white/15 hover:border-white/30"
              )}
              title={venue.date}
            >
              {venue.name}
            </button>
          ))}
        </div>
      </div>

      {currentVenue ? (
        <>
          {/* 행사장 정보 */}
          <div className="px-4 mb-4">
            <div className="atelier-card p-3.5">
              <div className="text-sm font-semibold text-foreground mb-2">{currentVenue.name}</div>
              {currentVenue.eventName && (
                <div className="text-xs text-primary mb-1.5">📌 {currentVenue.eventName}</div>
              )}
              {currentVenue.address && (
                <div className="text-xs text-muted-foreground mb-1 flex items-start gap-1.5">
                  <MapPin size={12} className="flex-shrink-0 mt-0.5" />
                  {currentVenue.address}
                </div>
              )}
              {currentVenue.date && (
                <div className="text-xs text-muted-foreground flex items-start gap-1.5">
                  <span className="text-[10px]">📅</span>
                  {currentVenue.date}
                </div>
              )}
            </div>
          </div>

          {/* 필터 및 GPS 버튼 */}
          <div className="px-4 mb-4 space-y-2">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs font-medium text-foreground flex items-center gap-1.5">
                <Filter size={14} />
                편의시설 필터
              </div>
              <button
                onClick={handleGetLocation}
                disabled={isLocating}
                className="px-3 py-1.5 rounded-lg bg-primary/20 text-primary text-xs font-medium hover:bg-primary/30 transition-colors disabled:opacity-50 flex items-center gap-1"
              >
                <Navigation size={12} />
                {isLocating ? "위치 찾는 중..." : "현재 위치"}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {Object.entries(FACILITY_TYPES).map(([type, info]) => (
                <button
                  key={type}
                  onClick={() => toggleFilter(type)}
                  className={cn(
                    "px-3 py-2 rounded-lg text-xs font-medium transition-all border flex items-center justify-center gap-1.5",
                    enabledFilters[type]
                      ? "bg-primary/20 text-primary border-primary/30"
                      : "bg-muted/50 text-muted-foreground border-white/10"
                  )}
                >
                  <span>{info.icon}</span>
                  <span className="hidden sm:inline">{info.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 지도 */}
          <div className="px-4 mb-4">
            <div
              ref={mapRef}
              className="w-full h-64 rounded-xl border border-white/15 overflow-hidden"
              style={{ background: "oklch(0.15 0.01 285)" }}
            />
          </div>

          {/* 사용자 위치 정보 */}
          {userLocation && (
            <div className="px-4 mb-4">
              <div className="atelier-card p-3.5 text-xs">
                <div className="font-semibold text-foreground mb-1">📍 현재 위치</div>
                <div className="text-muted-foreground">
                  위도: {userLocation.lat.toFixed(4)}, 경도: {userLocation.lng.toFixed(4)}
                </div>
              </div>
            </div>
          )}

          {/* 편의시설 목록 */}
          <div className="px-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium text-foreground">
                등록된 편의시설 ({currentVenue.facilities.filter((f) => enabledFilters[f.type]).length})
              </div>
            </div>

            {currentVenue.facilities.filter((f) => enabledFilters[f.type]).length === 0 && !showAddFacility && (
              <div className="atelier-card p-6 text-center">
                <div className="text-3xl mb-2">📍</div>
                <div className="text-xs text-readable-muted font-medium">필터링된 편의시설이 없습니다</div>
              </div>
            )}

            {currentVenue.facilities
              .filter((f) => enabledFilters[f.type])
              .map((facility) => {
                const facilityInfo = FACILITY_TYPES[facility.type] || FACILITY_TYPES.other;
                return (
                  <div key={facility.id} className="atelier-card p-3.5">
                    <div className="flex items-start gap-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-lg"
                        style={{ background: `${facilityInfo.color}20`, color: facilityInfo.color }}
                      >
                        {facilityInfo.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm text-foreground">{facility.name}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {facilityInfo.label}
                          {facility.floor && ` · ${facility.floor}층`}
                        </div>
                        {facility.description && (
                          <div className="text-xs text-muted-foreground mt-1.5">{facility.description}</div>
                        )}
                        <div className="text-[9px] text-muted-foreground/60 mt-1">
                          좌표: {facility.lat.toFixed(4)}, {facility.lng.toFixed(4)}
                        </div>
                      </div>
                      <button
                        onClick={() => deleteFacility(facility.id)}
                        className="p-1.5 text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}

            {/* 편의시설 추가 */}
            {showAddFacility ? (
              <div className="atelier-card p-4 space-y-2.5">
                <div className="text-sm font-medium text-foreground">새 편의시설 추가</div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="시설명 (예: 1층 화장실) *"
                    value={newFacilityName}
                    onChange={(e) => setNewFacilityName(e.target.value)}
                    className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground"
                    autoFocus
                  />
                  <select
                    value={newFacilityType}
                    onChange={(e) => setNewFacilityType(e.target.value)}
                    className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground"
                  >
                    {Object.entries(FACILITY_TYPES).map(([key, value]) => (
                      <option key={key} value={key}>
                        {value.icon} {value.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="위도 *"
                    value={newFacilityLat}
                    onChange={(e) => setNewFacilityLat(e.target.value)}
                    step="0.0001"
                    className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground"
                  />
                  <input
                    type="number"
                    placeholder="경도 *"
                    value={newFacilityLng}
                    onChange={(e) => setNewFacilityLng(e.target.value)}
                    step="0.0001"
                    className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground"
                  />
                </div>

                <input
                  type="text"
                  placeholder="층수 (선택, 예: B1)"
                  value={newFacilityFloor}
                  onChange={(e) => setNewFacilityFloor(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground"
                />

                <textarea
                  placeholder="설명 (선택, 예: 남녀 분리, 휠체어 접근 가능)"
                  value={newFacilityDesc}
                  onChange={(e) => setNewFacilityDesc(e.target.value)}
                  rows={2}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-white/10 bg-muted/50 text-foreground placeholder:text-muted-foreground resize-none"
                />

                <div className="flex gap-2">
                  <button
                    onClick={addFacility}
                    className="flex-1 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors"
                  >
                    추가
                  </button>
                  <button
                    onClick={() => {
                      setShowAddFacility(false);
                      setNewFacilityName("");
                      setNewFacilityType("restroom");
                      setNewFacilityDesc("");
                      setNewFacilityFloor("");
                      setNewFacilityLat("");
                      setNewFacilityLng("");
                    }}
                    className="px-4 py-2 rounded-lg bg-muted text-muted-foreground text-xs hover:bg-muted/80 transition-colors"
                  >
                    취소
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddFacility(true)}
                className="w-full atelier-card p-3.5 flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-primary hover:border-primary/30 transition-all duration-200"
              >
                <Plus size={16} />
                편의시설 추가
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="px-4">
          <div className="atelier-card p-8 text-center">
            <MapPin size={40} className="text-muted-foreground/30 mx-auto mb-3" />
            <div className="text-sm font-medium text-foreground">행사장을 선택해주세요</div>
          </div>
        </div>
      )}

      <div className="h-4" />
    </div>
  );
}
