import { useRef } from 'react';
import { Link } from 'react-router';
import { motion, useScroll, useTransform } from 'motion/react';
import { usePosts } from '../../lib/posts';
import { useEvents } from '../../lib/events';
import { useWorkProjects, workProgress, WORK_STATUS_LABEL } from '../../lib/work';
import { MEMBERS, MEMBER_LIST } from '../../lib/members';

/** 작성자 이름 → 멤버 색 (guest는 회색) */
function authorColor(author: string): string {
  if (author === '이상헌') return MEMBERS.sangheon.color;
  if (author === '이동현') return MEMBERS.donghyeon.color;
  return '#a39d8d';
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' });

const EASE = [0.22, 1, 0.36, 1] as const;

/** 아래에서 떠오르는 공통 리빌 */
function Reveal({ children, delay = 0, className = '' }: {
  children: React.ReactNode; delay?: number; className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export function Home() {
  const { posts } = usePosts();
  const { events } = useEvents();
  const { projects } = useWorkProjects();

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter(e => (e.endDate ?? e.date) >= today).slice(0, 4);
  const recentPosts = posts.slice(0, 3);
  const activeWork = projects.filter(p => p.status !== 'done').slice(0, 2);

  // ── 히어로 스크롤 연동 (스크롤하면 축소·페이드) ──
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const imgYLeft = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const imgYRight = useTransform(scrollYProgress, [0, 1], [0, -150]);

  const headline = ['동상', '이몽'];

  return (
    <div className="w-full overflow-x-clip">
      {/* ── Hero ── */}
      <section ref={heroRef} className="relative min-h-[92vh] border-b border-[var(--line)] flex items-center">
        <motion.div
          style={{ scale: heroScale, opacity: heroOpacity, y: heroY }}
          className="max-w-6xl mx-auto px-6 w-full py-24"
        >
          <motion.p
            className="ds-label mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            → 同床異夢
          </motion.p>

          <h1 className="text-[15vw] md:text-8xl lg:text-9xl font-bold tracking-tighter leading-[0.98] mb-10">
            {headline.map((word, i) => (
              <span key={i} className="inline-block overflow-hidden align-bottom mr-[0.22em]">
                <motion.span
                  className={`inline-block ${i >= 1 ? 'text-[var(--accent)]' : ''}`}
                  initial={{ y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.85, delay: 0.15 + i * 0.09, ease: EASE }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7, ease: EASE }}
            className="flex items-end justify-between flex-wrap gap-8"
          >
            <p className="text-[var(--sub)] max-w-sm leading-relaxed">
              이상헌 · 이동현
            </p>
            <div className="flex gap-3">
              <Link to="/playground" className="ds-btn">→ PLAYGROUND</Link>
              <Link to="/work" className="ds-btn-ghost">→ WORK</Link>
            </div>
          </motion.div>
        </motion.div>

        {/* 패럴랙스 프로필 이미지 */}
        <motion.img
          src={MEMBERS.sangheon.imageUrl}
          alt=""
          style={{ y: imgYLeft }}
          initial={{ opacity: 0, rotate: -6 }}
          animate={{ opacity: 1, rotate: -4 }}
          transition={{ duration: 1, delay: 0.9 }}
          className="hidden lg:block absolute right-[16%] top-[16%] w-36 h-44 object-cover border-2 border-[var(--ink)] shadow-[8px_8px_0_var(--accent)]"
        />
        <motion.img
          src={MEMBERS.donghyeon.imageUrl}
          alt=""
          style={{ y: imgYRight }}
          initial={{ opacity: 0, rotate: 5 }}
          animate={{ opacity: 1, rotate: 3 }}
          transition={{ duration: 1, delay: 1.05 }}
          className="hidden lg:block absolute right-[6%] top-[42%] w-36 h-44 object-cover border-2 border-[var(--ink)] shadow-[8px_8px_0_var(--accent2)]"
        />

        {/* 스크롤 힌트 */}
        <motion.div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 ds-label"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
        >
          SCROLL ↓
        </motion.div>
      </section>

      {/* ── 두 사람 ── */}
      <section className="border-b border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2">
          {MEMBER_LIST.map((m, i) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, x: i === 0 ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.8, ease: EASE }}
              className={`${i === 0 ? 'md:border-r border-b md:border-b-0' : ''} border-[var(--line)]`}
            >
              <Link to="/about" className="group flex items-center gap-6 py-12 md:px-8">
                <div className="overflow-hidden rounded-full shrink-0" style={{ border: `2px solid ${m.color}` }}>
                  <img
                    src={m.imageUrl}
                    alt={m.name}
                    className="w-20 h-20 rounded-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div>
                  <p className="ds-label mb-1" style={{ color: m.color }}>{m.short}</p>
                  <p className="text-2xl font-semibold tracking-tight group-hover:text-[var(--accent)] transition-colors">{m.name}</p>
                </div>
                <span className="ml-auto font-mono text-xl text-[var(--sub)] group-hover:text-[var(--accent)] group-hover:translate-x-2 transition-all">→</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── 인덱스: 최근 글 / 일정 / 진행 중 ── */}
      <section className="max-w-6xl mx-auto px-6 py-24 grid lg:grid-cols-3 gap-14 w-full">
        <Reveal>
          <div className="flex items-baseline justify-between mb-6">
            <p className="ds-label">→ LATEST</p>
            <Link to="/playground" className="text-xs font-mono text-[var(--sub)] hover:text-[var(--accent)]">ALL →</Link>
          </div>
          {recentPosts.length === 0 ? (
            <p className="text-sm text-[var(--sub)]">게시글이 없습니다</p>
          ) : (
            <ul className="divide-y divide-[var(--line)]">
              {recentPosts.map(p => (
                <li key={p.id}>
                  <Link to="/playground" className="group block py-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: authorColor(p.author) }} />
                      <span className="text-xs text-[var(--sub)]">{p.authorName}</span>
                      <span className="text-[11px] font-mono text-[var(--sub)]">{fmt(p.createdAt)}</span>
                    </div>
                    <p className="font-medium group-hover:text-[var(--accent)] transition-colors line-clamp-1">{p.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal delay={0.12}>
          <div className="flex items-baseline justify-between mb-6">
            <p className="ds-label">→ UPCOMING</p>
            <Link to="/calendar" className="text-xs font-mono text-[var(--sub)] hover:text-[var(--accent)]">ALL →</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-[var(--sub)]">다가오는 일정이 없습니다</p>
          ) : (
            <ul className="divide-y divide-[var(--line)]">
              {upcoming.map(e => (
                <li key={e.id} className="flex items-center gap-3 py-3.5 text-sm">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: MEMBERS[e.memberId].color }} />
                  <span className="font-mono text-xs text-[var(--sub)] shrink-0">{e.date.slice(5).replace('-', '.')}</span>
                  <span className="truncate">{e.title}</span>
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal delay={0.24}>
          <div className="flex items-baseline justify-between mb-6">
            <p className="ds-label">→ IN PROGRESS</p>
            <Link to="/work" className="text-xs font-mono text-[var(--sub)] hover:text-[var(--accent)]">ALL →</Link>
          </div>
          {activeWork.length === 0 ? (
            <p className="text-sm text-[var(--sub)]">진행 중인 프로젝트가 없습니다</p>
          ) : (
            <ul className="space-y-4">
              {activeWork.map(p => {
                const prog = workProgress(p);
                return (
                  <li key={p.id}>
                    <Link to={`/work/${p.id}`} className="group block border border-[var(--line)] bg-white p-4 hover:border-[var(--ink)] transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium group-hover:text-[var(--accent)] transition-colors line-clamp-1">{p.title}</p>
                        <span className="text-[10px] font-mono text-[var(--sub)] shrink-0 ml-2">{WORK_STATUS_LABEL[p.status]}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1 bg-[var(--paper)] border border-[var(--line)] overflow-hidden">
                          <motion.div
                            className="h-full bg-[var(--accent)]"
                            initial={{ width: 0 }}
                            whileInView={{ width: `${prog}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, ease: EASE }}
                          />
                        </div>
                        <span className="text-[11px] font-mono text-[var(--sub)]">{prog}%</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Reveal>
      </section>

      {/* ── 아카이브 링크 ── */}
      <section className="border-t border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-6 py-16 text-center">
          <Reveal>
            <div className="flex gap-3 justify-center">
              <Link to="/project" className="ds-btn">→ PROJECT</Link>
              <Link to="/gallery" className="ds-btn-ghost">→ GALLERY</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
