import type { OverlayType } from '../types';

export interface ModelConfig {
  /** Overlay type for clickable zones; arbitrary id for decorative items */
  type: OverlayType | string;
  label: string;

  /** GLB path relative to /public */
  path: string;

  position: [number, number, number];

  /** Uniform scale (number) or per-axis [x, y, z] */
  scale: number | [number, number, number];

  /** Euler rotation in radians [x, y, z] — optional */
  rotation?: [number, number, number];

  /** Height offset for the label sprite above the model origin */
  labelOffset: number;

  /** Shown immediately while GLB loads (and kept on load failure) */
  fallbackColor: number;
  fallbackSize: [number, number, number];

  /** When false, model is decorative — not clickable and no hover highlight. Defaults to true. */
  interactive?: boolean;
}

export const MODEL_CONFIGS: ModelConfig[] = [
  {
    type: 'about_dh',
    label: '이동현\n동상',
    path: '/models/statue_dh.glb',
    position: [-4, 0, -8],
    scale: 1,
    labelOffset: 6,
    fallbackColor: 0xb0b8c8,
    fallbackSize: [2.5, 5, 2.5],
  },
  {
    type: 'about_sh',
    label: '이상헌\n동상',
    path: '/models/statue_sh.glb',
    position: [4, 0, -8],
    scale: 1,
    labelOffset: 6,
    fallbackColor: 0xc8c0b0,
    fallbackSize: [2.5, 5, 2.5],
  },
  {
    type: 'gallery',
    label: '갤러리',
    path: '/models/gallery.glb',
    position: [-13, 0, -6],
    scale: 1,
    labelOffset: 4,
    fallbackColor: 0xd46b9a,
    fallbackSize: [8, 3, 1],
  },
  {
    type: 'project',
    label: '프로젝트',
    path: '/models/project.glb',
    position: [10, 0, -8],
    scale: 5,
    rotation: [0, -Math.PI / 6, 0],
    labelOffset: 5,
    fallbackColor: 0x4a7fcb,
    fallbackSize: [6, 4, 1],
  },
  {
    type: 'playground',
    label: '술집\n(게시판)',
    path: '/models/pub.glb',
    position: [0, 0, 14],
    scale: 1,
    labelOffset: 5.5,
    fallbackColor: 0xd4922a,
    fallbackSize: [8, 4, 7],
  },
  {
    type: 'contact',
    label: '연락처',
    path: '/models/contact.glb',
    position: [12, 0, 6],
    scale: 1,
    labelOffset: 4.5,
    fallbackColor: 0xe06030,
    fallbackSize: [7, 3.5, 6],
  },
  {
    type: 'guestbook',
    label: '방명록',
    path: '/models/guestbook.glb',
    position: [0, 0, -8],
    scale: 1,
    labelOffset: 2,
    fallbackColor: 0x9370db,
    fallbackSize: [0.7, 0.7, 0.7],
  },
  // Decorative sign in front of the guestbook — label shows a message
  {
    type: 'sign',
    label: '-공사중-',
    path: '/models/sign.glb',
    position: [0, 0, -5],
    scale: 0.1,
    labelOffset: 3,
    fallbackColor: 0xc8a060,
    fallbackSize: [1, 2, 0.2],
    interactive: false,
  },
];
