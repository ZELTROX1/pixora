const EMOJI_PLACEHOLDERS = [
  '🌅', '🏙️', '👥', '🍕', '🎨', '⛰️', '🌳', '🌊',
  '🦁', '🌺', '🌮', '🎭', '🏞️', '🌸', '🐘', '🌲',
  '🍱', '🎪', '🌙', '🌻', '🏖️', '🐠', '🌷', '🏔️',
  '🦜', '🌴', '🍜', '🎨', '⛩️', '🌵', '🦒', '🌼',
  '🌞', '🏰', '🌌', '🎆',
];

const CATEGORIES = ['nature', 'urban', 'people', 'food', 'abstract'];
const COLLECTION_NAMES = ['Summer 2025', 'Winter Scenes', 'City Life', 'Food Diaries', 'Art Gallery'];

export const generateMockImages = (count = 36) => {
  const images = [];
  for (let i = 0; i < count; i++) {
    images.push({
      id: `img_${i + 1}`,
      name: `image_${String(i + 1).padStart(3, '0')}.jpg`,
      path: `/images/collection/image_${String(i + 1).padStart(3, '0')}.jpg`,
      emoji: EMOJI_PLACEHOLDERS[i % EMOJI_PLACEHOLDERS.length],
      similarity: parseFloat((0.55 + Math.random() * 0.45).toFixed(2)),
      dimensions: `${1200 + Math.floor(Math.random() * 1800)}x${800 + Math.floor(Math.random() * 1200)}`,
      fileSize: `${(0.5 + Math.random() * 4).toFixed(1)} MB`,
      format: 'JPEG',
      collection: COLLECTION_NAMES[Math.floor(Math.random() * COLLECTION_NAMES.length)],
      category: CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)],
      dateIndexed: `${Math.floor(Math.random() * 48)} hours ago`,
      tags: ['landscape', 'outdoor', 'nature']
        .sort(() => 0.5 - Math.random())
        .slice(0, Math.floor(Math.random() * 3) + 1),
    });
  }
  return images;
};

export const mockImages = generateMockImages(36);

export const EMOJI_LIST = EMOJI_PLACEHOLDERS;
export const CATEGORIES_LIST = CATEGORIES;
export const COLLECTIONS_LIST = COLLECTION_NAMES;
