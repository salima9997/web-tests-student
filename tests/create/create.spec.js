import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { generateAdvertisement } from '../../helpers/advertisementData.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';

function trackCreationRequests(page) {
  const requests = [];

  page.on('request', (request) => {
    if (
      request.method() === 'POST' &&
      new URL(request.url()).pathname ===
        '/api/v1/advertisement'
    ) {
      requests.push(request);
    }
  });

  return requests;
}

test.describe('Создание объявления', () => {

  test('Публикация объявления с корректными данными',
    async ({ authedPage, advertisements }) => {
      const data = generateAdvertisement();

      const createPage =
        new CreateAdvertisementPage(authedPage);

      const catalogPage =
        new CatalogPage(authedPage);

      const advertisementPage =
        new AdvertisementPage(authedPage);

      const myAdvertisementsPage =
        new MyAdvertisementsPage(authedPage);

      await createPage.open();
      await createPage.fillForm(data);

      await expect(createPage.photoPreview)
        .toBeVisible();

      const [response] = await Promise.all([
        authedPage.waitForResponse((response) =>
          new URL(response.url()).pathname ===
            '/api/v1/advertisement' &&
          response.request().method() === 'POST' &&
          response.status() === 201
        ),
        createPage.publish(),
      ]);

      const advertisement = await response.json();
      advertisements.remember(advertisement.id);

      await expect(
        authedPage,
        'Форма публикации должна закрыться'
      ).not.toHaveURL(/\/advertisements\/create/);

      await test.step('Проверка в моих объявлениях',
        async () => {
            await myAdvertisementsPage.open();

            await expect(authedPage).toHaveURL(
            /\/my\/advertisements$/
            );

            await expect(
            myAdvertisementsPage.container
            ).toBeVisible();

            await expect(
            myAdvertisementsPage.card(advertisement.id),
            `Объявление с ID ${advertisement.id} должно быть в списке`
            ).toBeVisible();

            await expect(
            myAdvertisementsPage.cardTitle(advertisement.id),
            'Название опубликованного объявления должно совпадать'
            ).toHaveText(data.title);
        }
      );

      await test.step('Поиск объявления в каталоге',
        async () => {
            await catalogPage.open();
            await catalogPage.search(data.title);

            await expect(
            catalogPage.card(advertisement.id),
            'Опубликованное объявление должно быть в выдаче'
            ).toBeVisible();

            await expect(
            catalogPage.cardTitle(advertisement.id),
            'Название объявления в выдаче должно совпадать'
            ).toHaveText(data.title);
        }
      );

      await test.step('Проверка содержимого объявления',
        async () => {
            await catalogPage.openAdvertisement(
                advertisement.id
            );

            await expect(authedPage).toHaveURL(
                new RegExp(`/advertisements/${advertisement.id}$`)
            );

            await expect(
                advertisementPage.title,
                'Название должно совпадать с введённым'
            ).toHaveText(data.title);

            await expect(
                advertisementPage.descriptionText,
                'Описание должно совпадать с введённым'
            ).toHaveText(data.description);

            await expect(
                advertisementPage.priceText,
                'Цена должна совпадать с введённой'
            ).toHaveText(
                `${data.price.toLocaleString('ru-RU')} ₽`
            );

            await expect(
                advertisementPage.quantityText,
                'Количество должно совпадать с введённым'
            ).toHaveText(`В наличии ${data.quantity} шт.`);

            await expect(
                advertisementPage.photo(data.title),
                'Фотография объявления должна отображаться'
            ).toBeVisible();

            await expect.poll(
                () => advertisementPage.photo(data.title)
                .evaluate(img => img.complete && img.naturalWidth > 0),
                { message: 'Фотография должна успешно загрузиться' }
            ).toBe(true);
        }
      );
    }
  );

  test('Отправка пустой формы',
    async ({ authedPage, advertisements }) => {
      const createPage =
        new CreateAdvertisementPage(authedPage);

      const requests = trackCreationRequests(authedPage);

      await createPage.open();
      await createPage.publish();

      await expect(authedPage).toHaveURL(
        /\/advertisements\/create/
      );

      await expect(createPage.publishButton)
        .toBeVisible();

      await expect(createPage.titleError)
        .toHaveText('Введите название объявления');

      await expect(createPage.descriptionError)
        .toHaveText('Добавьте описание');

      await expect(createPage.photoError)
        .toHaveText('Загрузите хотя бы одну фотографию');

      expect(
        requests,
        'Запрос на создание объявления не должен отправляться'
      ).toHaveLength(0);
    }
  );

  test('Цена превышает максимально допустимую',
    async ({ authedPage, advertisements }) => {
      const data = generateAdvertisement({
        price: 1000001,
      });

      const createPage =
        new CreateAdvertisementPage(authedPage);

      const requests = trackCreationRequests(authedPage);

      await createPage.open();
      await createPage.fillForm(data);

      await expect(createPage.photoPreview)
        .toBeVisible();

      await createPage.publish();

      await expect(createPage.priceError)
        .toHaveText(
          'Цена не должна превышать 1 000 000 ₽'
        );

      await expect(authedPage).toHaveURL(
        /\/advertisements\/create/
      );

      await expect(createPage.titleInput)
        .toHaveValue(data.title);

      await expect(createPage.descriptionInput)
        .toHaveValue(data.description);

      await expect(createPage.priceInput)
        .toHaveValue(String(data.price));

      await expect(createPage.quantityInput)
        .toHaveValue(String(data.quantity));

      await expect(createPage.photoPreview)
        .toBeVisible();

      expect(
        requests,
        'При некорректной цене запрос не отправляется'
      ).toHaveLength(0);
    }
  );

  test('Количество превышает максимально допустимое',
    async ({ authedPage, advertisements }) => {
      const data = generateAdvertisement({
        quantity: 101,
      });

      const createPage =
        new CreateAdvertisementPage(authedPage);

      const requests = trackCreationRequests(authedPage);

      await createPage.open();
      await createPage.fillForm(data);

      await expect(createPage.photoPreview)
        .toBeVisible();

      await createPage.publish();

      await expect(createPage.quantityError)
        .toHaveText(
          'Количество не должно превышать 100'
        );

      await expect(authedPage).toHaveURL(
        /\/advertisements\/create/
      );

      await expect(createPage.titleInput)
        .toHaveValue(data.title);

      await expect(createPage.descriptionInput)
        .toHaveValue(data.description);

      await expect(createPage.priceInput)
        .toHaveValue(String(data.price));

      await expect(createPage.quantityInput)
        .toHaveValue(String(data.quantity));

      await expect(createPage.photoPreview)
        .toBeVisible();

      expect(
        requests,
        'При некорректном количестве запрос не отправляется'
      ).toHaveLength(0);
    }
  );

  test('Гость не может открыть форму создания объявления',
    async ({ page }) => {
        const createPage =
        new CreateAdvertisementPage(page);

        await createPage.open();

        await expect(page).toHaveURL(/\/auth\/login/);

        await expect(
        page.getByRole('heading', {
            level: 1,
            name: 'Вход в аккаунт',
            exact: true,
        })
        ).toBeVisible();
    }
  );

});