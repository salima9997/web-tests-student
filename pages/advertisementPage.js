export class AdvertisementPage {
  constructor(page) {
    this.page = page;

    this.title = page.locator(
      '[data-marker="ad-title"]'
    );

    this.descriptionText = page.locator(
      '[data-marker="ad-description"]'
    );

    this.priceText = page.locator(
      '[data-marker="ad-price"]'
    );

    this.quantityText = page.locator(
      '[data-marker="ad-quantity"]'
    );
  }

  description(text) {
    return this.descriptionText.filter({
      hasText: text,
    });
  }

  price(value) {
    const formatted = Number(value)
      .toLocaleString('ru-RU');

    return this.priceText.filter({
      hasText: `${formatted} ₽`,
    });
  }

  quantity(value) {
    return this.quantityText.filter({
      hasText: new RegExp(`\\b${value}\\b`),
    });
  }

  photo(title) {
    return this.page.getByRole('img', {
      name: `${title} - фото 1`,
      exact: true,
    });
  }
}