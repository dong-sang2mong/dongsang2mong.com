export interface TeamMember {
  name: string;
  role: string;
  imageUrl: string;
  keywords: string[];
  description: string;
}

export const siteInfo = {
  title: '동상이몽',
  subtitle: '同床異夢',
  tagline: '이동현, 이상헌',
  description:
    '동상이몽은 이상헌과 이동현이 함께 만들어가는 프로젝트입니다.\n\n같은 곳에 있지만 각자의 시선으로 세상을 바라보고, 그 다름이 모여 하나의 이야기가 됩니다. 코드, 사유, 일상 — 두 사람이 각자의 방식으로 기록하고 쌓아가는 공간입니다.',
};

export const teamMembers: TeamMember[] = [
  {
    name: '이상헌',
    role: 'Co-Founder',
    imageUrl: '/images/team/lee-sangheon.jpg',
    keywords: ['개발', '구현', 'AI'],
    description:
      '기술로 세상을 읽고 표현하는 것을 즐깁니다. 코드 한 줄 한 줄에 의미를 담으려 하고, 새로운 구조를 설계하는 과정에서 가장 큰 즐거움을 느낍니다. 이 공간을 통해 생각을 정리하고, 만들어가는 과정을 나눕니다.',
  },
  {
    name: '이동현',
    role: 'Co-Founder',
    imageUrl: '/images/team/lee-donghyun.jpg',
    keywords: ['연구', '기획', '3D'],
    description:
      '그래픽스, 컴퓨터 비전 등 컴퓨터의 시각적인 부분에 관심을 가지고 있습니다. 새로운 기술을 탐구하고, 그것을 실제 프로젝트에 적용하는 것을 좋아합니다. 여러가지 아이디어를 구현하고, 그 과정에서 얻은 인사이트를 공유하는 것을 즐깁니다.',
  },
];
