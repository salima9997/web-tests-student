import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const photoPath = fileURLToPath(
  new URL('../tests/testdata/photo.png', import.meta.url)
);

export function generateAdvertisement(overrides = {}) {
  return {
    title: `Тест ${randomUUID()}`,
    description: 'Описание тестового объявления Playwright',
    price: 1500,
    quantity: 3,
    photo: photoPath,
    ...overrides,
  };
}