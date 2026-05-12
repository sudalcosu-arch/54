/**
 * Home Page - Simplified Design
 * 단순하고 깔끔한 홈페이지
 */

import { motion } from 'framer-motion';
import { Users, CheckCircle2, Link2, MapPin, Camera, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocation } from 'wouter';

const features = [
  {
    icon: CheckCircle2,
    label: '체크리스트',
    path: '/checklist',
  },
  {
    icon: Link2,
    label: '쇼핑',
    path: '/shopping',
  },
  {
    icon: MapPin,
    label: '지도',
    path: '/venue',
  },
  {
    icon: Camera,
    label: '매칭',
    path: '/matching',
  },
];

export default function Home() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5 flex flex-col">
      {/* 히어로 섹션 */}
      <section className="flex-1 flex items-center justify-center px-4 py-20">
        {/* 배경 그래디언트 */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 blur-3xl" />
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />

        <div className="relative z-10 w-full max-w-2xl">
          {/* 메인 콘텐츠 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-8"
          >
            {/* 로고 */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex justify-center"
            >
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
                <span className="text-4xl font-bold text-white">C</span>
              </div>
            </motion.div>

            {/* 제목 */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-5xl lg:text-6xl font-bold leading-tight"
            >
              <span className="gradient-text">CosAtelier</span>
              <br />
              <span className="text-white/90 text-4xl lg:text-5xl">코스프레 올인원</span>
            </motion.h1>

            {/* 설명 */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-lg text-white/70 max-w-md mx-auto leading-relaxed"
            >
              캐릭터 제작부터 행사 참가까지 모든 것을 한곳에서 관리하세요
            </motion.p>

            {/* 버튼 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Button
                onClick={() => navigate('/checklist')}
                className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white px-8 py-6 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all"
              >
                시작하기
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 기능 섹션 */}
      <section className="px-4 py-20 border-t border-border/20">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  viewport={{ once: true }}
                  onClick={() => navigate(feature.path)}
                  className="group isometric-card p-6 flex flex-col items-center gap-3 hover:scale-105 transition-transform"
                >
                  {/* 아이콘 */}
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent p-2.5 group-hover:scale-110 transition-transform">
                    <Icon className="w-full h-full text-white" />
                  </div>

                  {/* 라벨 */}
                  <span className="text-sm font-semibold text-white/80 group-hover:text-white transition-colors">
                    {feature.label}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
