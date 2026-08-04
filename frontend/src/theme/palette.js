export const brandPalette = {
  blush: '#F57AA4',
  lilac: '#9189E1',
  sky: '#4AA7F5',
  mint: '#3FC894',
  honey: '#F38C2E',
  coral: '#FF9EBE',
};

export const withAlpha = (hex, alpha = 0.16) => {
  if (!hex) return 'rgba(0,0,0,0)';
  const sanitized = hex.replace('#', '');
  const bigint = parseInt(sanitized, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const homeThemes = {
  hero: {
    gradient: 'linear-gradient(120deg, #FFF3F8 0%, #F4EEFF 45%, #E9F7FF 100%)',
    border: '#F8DDEB',
  },
  quickActions: {
    daily: '#F8B6C9',
    risk: '#FFBAA0',
    advice: '#C7B7FF',
  },
  stats: {
    logs: '#F7C7D8',
    streak: '#C7C7FF',
    badges: '#FFD4B2',
    delivery: '#9FD9FF',
  },
  essentials: {
    risk: '#FFB5A1',
    advice: '#CABEFF',
    diet: '#8FD9BD',
  },
  sections: {
    risk: { background: '#FFF4EF', border: '#FFD7C8' },
    diet: { background: '#F1FFF7', border: '#C0F0D9' },
    advice: { background: '#F6F0FF', border: '#DDD0FF' },
    logs: { background: '#EFF7FF', border: '#C7E1FF' },
  },
};

export const messageThemes = {
  hero: {
    gradient: 'linear-gradient(120deg, #FFF4F9 0%, #F7EDFF 50%, #EDF7FF 100%)',
    border: '#FFE2F0',
  },
  info: { background: '#FFFFFF', border: '#F4E8F2' },
  dailyCard: { background: '#FFF7FA', border: '#FFDDEB' },
  milestoneCard: { background: '#F3FBFF', border: '#D6EEFF' },
};


