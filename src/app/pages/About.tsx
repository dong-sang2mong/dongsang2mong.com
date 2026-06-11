import { motion } from 'motion/react';
import { siteInfo, teamMembers } from '../data/aboutData';

function MemberCard({ member, delay }: { member: typeof teamMembers[number]; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="flex flex-col border border-[var(--line)] rounded-2xl overflow-hidden hover:border-[var(--line)] transition-colors"
    >
      {/* 세로형 인물 사진 */}
      <div className="w-full aspect-[3/4] bg-[var(--panel)] overflow-hidden">
        <img
          src={member.imageUrl}
          alt={member.name}
          className="w-full h-full object-cover"
          onError={e => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
            (e.currentTarget.parentElement as HTMLElement).style.background =
              member.name === '이상헌' ? '#eef2ff' : '#f5f3ff';
          }}
        />
      </div>

      {/* 정보 */}
      <div className="p-8 flex flex-col gap-4">
        <div>
          <h3 className="text-2xl font-bold tracking-tight">{member.name}</h3>
          <p className="text-[var(--accent)] text-sm font-medium mt-1">{member.role}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {member.keywords.map(kw => (
            <span key={kw} className="px-3 py-1 bg-[var(--panel)] text-[var(--ink)]/80 text-xs font-medium rounded-full">
              {kw}
            </span>
          ))}
        </div>

        <p className="text-[var(--ink)]/80 text-sm leading-[1.85] whitespace-pre-wrap">{member.description}</p>
      </div>
    </motion.div>
  );
}

export function About() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-20">

      {/* 상단 전체 소개 */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-20">
        <p className="text-xs font-semibold tracking-widest text-[var(--accent)] mb-4">ABOUT</p>
        <div className="flex items-baseline gap-4 mb-6">
          <h1 className="text-5xl font-bold tracking-tight">{siteInfo.title}</h1>
          <span className="text-2xl text-[var(--sub)] font-light">{siteInfo.subtitle}</span>
        </div>
        <p className="text-lg text-[var(--accent)] font-medium mb-8">{siteInfo.tagline}</p>
        <div className="max-w-2xl">
          {siteInfo.description.split('\n\n').map((para, i) => (
            <p key={i} className="text-[var(--ink)]/80 text-base leading-[1.9] mb-4 last:mb-0">
              {para}
            </p>
          ))}
        </div>
      </motion.div>

      {/* 구분선 */}
      <motion.hr
        initial={{ scaleX: 0, originX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="border-[var(--line)] mb-16"
      />

      {/* Team 섹션 */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <p className="text-xs font-semibold tracking-widest text-[var(--accent)] mb-10">TEAM</p>
        <div className="grid md:grid-cols-2 gap-8">
          {teamMembers.map((m, i) => (
            <MemberCard key={m.name} member={m} delay={0.35 + i * 0.1} />
          ))}
        </div>
      </motion.div>

    </div>
  );
}
