// ─────────────────────────────────────────────────────────────────────────────
// Playground 게시판 카테고리 — 단일 source of truth
//
// 카테고리를 추가/삭제하려면 이 파일만 수정하면 됩니다.
//   1) 작성자별 배열에 { key, label } 항목을 추가/제거
//   2) `as const`로 인해 타입(PostSubCategory)에 자동 반영됨
// ─────────────────────────────────────────────────────────────────────────────

export const PLAYGROUND_CATEGORIES = {
  sangheon: [
    { key: 'notice',   label: 'Notice'   },
    { key: 'cs',       label: 'C.S'      },
    { key: 'life',     label: 'Life'     },
    { key: 'research', label: 'Research' },
    { key: 'running',  label: 'Running'  },
  ],
  donghyeon: [
    { key: 'notice',   label: 'Notice'   },
    { key: 'cs',       label: 'C.S'      },
    { key: 'life',     label: 'Life'     },
    { key: 'research', label: 'Research' },
  ],
} as const;

export type PlaygroundAuthorTab = keyof typeof PLAYGROUND_CATEGORIES;

/** 모든 작성자의 카테고리 key 합집합 (예: 'notice' | 'cs' | ... | 'running') */
export type PlaygroundCategoryKey =
  typeof PLAYGROUND_CATEGORIES[PlaygroundAuthorTab][number]['key'];
