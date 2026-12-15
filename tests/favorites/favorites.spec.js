import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

test.describe('Избранное гостя', () => {

  test('Пустой список избранного',
    async ({ page }) => {
      const catalogPage = new CatalogPage(page);
      const favoritesPage = new FavoritesPage(page);

      await catalogPage.open();
      await favoritesPage.open();

      await expect(page).toHaveURL(/\/favorites$/);

      await expect(favoritesPage.heading)
        .toHaveText('Избранное');

      await expect(favoritesPage.emptyMessage)
        .toBeVisible();

      await expect(
        favoritesPage.cards,
        'В новом сеансе избранное должно быть пустым'
      ).toHaveCount(0);
    }
  );

  test('Добавление объявления в избранное',
    async ({ page, advertisements }) => {
      const advertisement =
        await advertisements.create();

      const catalogPage = new CatalogPage(page);
      const favoritesPage = new FavoritesPage(page);

      await catalogPage.open();
      await catalogPage.search(advertisement.title);

      await expect(
        catalogPage.cardTitle(advertisement.id)
      ).toHaveText(advertisement.title);

      await expect(
        catalogPage.favoriteButton(advertisement.id)
      ).toHaveAttribute('aria-pressed', 'false');

      await catalogPage.toggleFavorite(advertisement.id);

      await expect(
        catalogPage.favoriteButton(advertisement.id),
        'После добавления сердечко должно быть выбрано'
      ).toHaveAttribute('aria-pressed', 'true');

      await favoritesPage.open();

      await expect(page).toHaveURL(/\/favorites$/);

      await expect(
        favoritesPage.card(advertisement.id)
      ).toBeVisible();

      await expect(
        favoritesPage.cardTitle(advertisement.id),
        'Название объявления в избранном должно совпадать'
      ).toHaveText(advertisement.title);

      await expect(
        favoritesPage.advertisementLink(advertisement.id)
      ).toHaveAttribute(
        'href',
        `/advertisements/${advertisement.id}`
      );

      await expect(
        favoritesPage.favoriteButton(advertisement.id)
      ).toHaveAttribute('aria-pressed', 'true');

      await expect(favoritesPage.cards).toHaveCount(1);
    }
  );

  test('Сохранение избранного после обновления страницы',
    async ({ page, advertisements }) => {
      const advertisement =
        await advertisements.create();

      const catalogPage = new CatalogPage(page);
      const favoritesPage = new FavoritesPage(page);

      await catalogPage.open();
      await catalogPage.search(advertisement.title);

      await catalogPage.toggleFavorite(advertisement.id);

      await expect(
        catalogPage.favoriteButton(advertisement.id)
      ).toHaveAttribute('aria-pressed', 'true');

      await favoritesPage.open();

      await expect(
        favoritesPage.card(advertisement.id)
      ).toBeVisible();

      await favoritesPage.reload();

      await expect(
        favoritesPage.card(advertisement.id),
        'После обновления объявление должно сохраниться'
      ).toBeVisible();

      await expect(
        favoritesPage.cardTitle(advertisement.id)
      ).toHaveText(advertisement.title);

      await expect(
        favoritesPage.favoriteButton(advertisement.id),
        'После обновления сердечко должно быть выбрано'
      ).toHaveAttribute('aria-pressed', 'true');

      await expect(favoritesPage.cards).toHaveCount(1);
    }
  );

  test('Удаление объявления из избранного',
    async ({ page, advertisements }) => {
      const advertisement =
        await advertisements.create();

      const catalogPage = new CatalogPage(page);
      const favoritesPage = new FavoritesPage(page);

      await catalogPage.open();
      await catalogPage.search(advertisement.title);

      await catalogPage.toggleFavorite(advertisement.id);

      await expect(
        catalogPage.favoriteButton(advertisement.id)
      ).toHaveAttribute('aria-pressed', 'true');

      await favoritesPage.open();

      await expect(
        favoritesPage.card(advertisement.id)
      ).toBeVisible();

      await favoritesPage.toggleFavorite(advertisement.id);

      await expect(
        favoritesPage.card(advertisement.id),
        'Удалённое объявление должно исчезнуть'
      ).toHaveCount(0);

      await expect(favoritesPage.cards).toHaveCount(0);

      await expect(favoritesPage.emptyMessage)
        .toBeVisible();

      await catalogPage.open();
      await catalogPage.search(advertisement.title);

      await expect(
        catalogPage.card(advertisement.id)
      ).toBeVisible();

      await expect(
        catalogPage.favoriteButton(advertisement.id),
        'После удаления сердечко в каталоге не выбрано'
      ).toHaveAttribute('aria-pressed', 'false');
    }
  );

  test('Поиск несуществующего объявления в избранном',
    async ({ page, advertisements }) => {
      const first = await advertisements.create();
      const second = await advertisements.create();

      const catalogPage = new CatalogPage(page);
      const favoritesPage = new FavoritesPage(page);

      await catalogPage.open();

      for (const advertisement of [first, second]) {
        await catalogPage.search(advertisement.title);

        await catalogPage.toggleFavorite(advertisement.id);

        await expect(
          catalogPage.favoriteButton(advertisement.id)
        ).toHaveAttribute('aria-pressed', 'true');
      }

      await favoritesPage.open();

      await expect(favoritesPage.cards).toHaveCount(2);

      await expect(
        favoritesPage.card(first.id)
      ).toBeVisible();

      await expect(
        favoritesPage.card(second.id)
      ).toBeVisible();

      await favoritesPage.search(
        'НесуществующийТоварXYZ987654'
      );

      await expect(
        favoritesPage.cards,
        'При отсутствии совпадений карточек быть не должно'
      ).toHaveCount(0);

      await expect(favoritesPage.emptyMessage)
        .toBeVisible();

      await favoritesPage.clearSearch();

      await expect(favoritesPage.searchInput)
        .toHaveValue('');

      await expect(
        favoritesPage.cards,
        'После очистки поиска обе карточки должны вернуться'
      ).toHaveCount(2);

      for (const advertisement of [first, second]) {
        await expect(
          favoritesPage.card(advertisement.id)
        ).toBeVisible();

        await expect(
          favoritesPage.cardTitle(advertisement.id)
        ).toHaveText(advertisement.title);

        await expect(
          favoritesPage.favoriteButton(advertisement.id),
          `Сердечко объявления ${advertisement.title} выбрано`
        ).toHaveAttribute('aria-pressed', 'true');
      }
    }
  );

});