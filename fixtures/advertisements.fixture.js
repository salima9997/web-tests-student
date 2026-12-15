import { test as base, expect } from './auth.fixture.js';
import { loadCredentials } from '../configs/environment.js';
import { login } from '../helpers/auth.js';

import {
  createAdvertisement,
  deleteAdvertisement,
} from '../helpers/advertisements.js';

import {
  generateAdvertisement,
} from '../helpers/advertisementData.js';

export const test = base.extend({
  advertisements: async ({ request, page }, use) => {
    const auth = await login(request, loadCredentials());
    const createdIds = new Set();
    const pendingResponses = [];
    const captureErrors = [];

    function remember(id) {
      if (!id) {
        throw new Error('Не получен ID созданного объявления');
      }

      createdIds.add(id);
    }

    const onResponse = (response) => {
      const isCreation =
        new URL(response.url()).pathname ===
          '/api/v1/advertisement' &&
        response.request().method() === 'POST' &&
        response.status() === 201;

      if (isCreation) {
        const pending = response.json()
          .then((data) => remember(data.id))
          .catch((error) => captureErrors.push(error));

        pendingResponses.push(pending);
      }
    };

    page.on('response', onResponse);

    try {
      await use({
        async create(overrides = {}) {
          const data = generateAdvertisement(overrides);

          const advertisement = await createAdvertisement(
            request,
            auth.token,
            data
          );

          remember(advertisement.id);

          return advertisement;
        },

        remember,
      });
    } finally {
      page.off('response', onResponse);

      await Promise.all(pendingResponses);

      const errors = [...captureErrors];

      for (const id of createdIds) {
        try {
          await deleteAdvertisement(request, auth, id);
        } catch (error) {
          errors.push(error);
        }
      }

      if (errors.length > 0) {
        throw new AggregateError(
          errors,
          'Ошибка сохранения ID или очистки тестовых объявлений'
        );
      }
    }
  },
});

export { expect };