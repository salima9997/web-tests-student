import { createReadStream } from 'node:fs';

const endpoint = '/api/v1/advertisement';

export async function createAdvertisement(request, token, data) {
  const response = await request.post(endpoint, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    multipart: {
      title: data.title,
      description: data.description,
      price: String(data.price),
      quantity: String(data.quantity),
      photos: createReadStream(data.photo),
    },
  });

  if (response.status() !== 201) {
    throw new Error(
      `Ошибка создания объявления: ${response.status()} ${await response.text()}`
    );
  }

  return response.json();
}

export async function getAdvertisement(request, id) {
  const response = await request.get(endpoint, {
    params: { id },
  });

  if (response.status() === 404) {
    return null;
  }

  if (!response.ok()) {
    throw new Error(
      `Ошибка получения объявления ${id}: ${response.status()}`
    );
  }

  return response.json();
}

export async function deleteAdvertisement(request, auth, id) {
  const advertisement = await getAdvertisement(request, id);

  if (!advertisement) {
    return;
  }

  if (advertisement.user_id !== auth.user.id) {
    throw new Error(
      `Объявление ${id} принадлежит другому пользователю. Удаление отменено.`
    );
  }

  const response = await request.delete(endpoint, {
    headers: {
      Authorization: `Bearer ${auth.token}`,
    },
    params: { id },
  });

  if (response.status() !== 204) {
    throw new Error(
      `Ошибка удаления объявления ${id}: ${response.status()}`
    );
  }
}