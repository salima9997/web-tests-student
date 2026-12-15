export class CatalogPage {
  constructor(page) {
    this.page = page;

    this.searchInput = page.locator(
      '[data-marker="search-input"]'
    );

    this.cards = page.locator(
      '[data-marker="advertisement-card"]'
    );
  }

  async open() {
    await this.page.goto('/');
  }

  async search(title) {
    await this.searchInput.fill(title);
  }

  card(id) {
    return this.cards.filter({
      has: this.page.locator(
        `a[href="/advertisements/${id}"]`
      ),
    });
  }

  title(title) {
    return this.cards.getByText(title, {
      exact: true,
    });
  }

  cardTitle(id) {
    return this.card(id).locator(
      '[data-marker="ad-card-title"]'
    );
  }

  advertisementLink(id) {
    return this.card(id).locator(
      `a[href="/advertisements/${id}"]`
    );
  }

  favoriteButton(id) {
    return this.card(id).locator(
      '[data-marker="favorite-button"]'
    );
  }

  async toggleFavorite(id) {
    await this.favoriteButton(id).click();
  }

  async isFavorite(id) {
    return (
      await this.favoriteButton(id)
        .getAttribute('aria-pressed')
    ) === 'true';
  }

  async openAdvertisement(id) {
    await this.advertisementLink(id).click();
  }
}