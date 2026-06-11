import { MEMBERS, type MemberId } from '../../lib/members';

export function MemberChip({ id, size = 'sm' }: { id: MemberId; size?: 'sm' | 'md' }) {
  const m = MEMBERS[id];
  const img = size === 'sm' ? 'w-5 h-5' : 'w-7 h-7';
  return (
    <span className="inline-flex items-center gap-1.5">
      <img
        src={m.imageUrl}
        alt={m.name}
        className={`${img} rounded-full object-cover`}
        style={{ border: `1.5px solid ${m.color}` }}
      />
      <span className={`${size === 'sm' ? 'text-xs' : 'text-sm'} text-[var(--sub)]`}>{m.name}</span>
    </span>
  );
}
