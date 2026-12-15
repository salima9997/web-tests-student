import { CatalogPage } from './catalogPage.js';

export class FavoritesPage extends CatalogPage {
  constructor(page) {
    super(page);

    this.favoritesLink = page.locator(
      '[data-marker="favorites-link-guest"]:visible, ' +
      '[data-marker="favorites-link-mobile-guest"]:visible'
    );

    this.heading = page.locator(
      '[data-marker="favorites-title"]'
    );

    this.emptyMessage = page.getByRole('heading', {
      level: 3,
      name: 'В избранном пока пусто',
      exact: true,
    });

    this.searchInput = page.locator(
      '[data-marker="favorites-search"]'
    );

    this.grid = page.locator(
      '[data-marker="favorites-grid"]'
    );

    this.cards = this.grid.locator(
      '[data-marker="advertisement-card"]'
    );

    this.guestNotice = page.locator(
      '[data-marker="guest-favorites-notice"]'
    );
  }

  async open() {
    await this.favoritesLink.click();
  }

  async search(text) {
    await this.searchInput.fill(text);
  }

  async clearSearch() {
    await this.searchInput.clear();
  }

  async reload() {
    await this.page.reload();
  }
}