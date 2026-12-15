export class MyAdvertisementsPage {
  constructor(page) {
    this.page = page;

    this.userMenuButton = page.locator(
      '[data-marker="user-menu-button"]'
    );

    this.myAdvertisementsLink = page.locator(
      '[data-marker="my-ads-dropdown-link"]'
    );

    this.container = page.locator(
      '[data-marker="my-ads-page"]'
    );

    this.cards = page.locator(
      '[data-marker="my-ad-card"]'
    );
  }

  async open() {
    await this.userMenuButton.click();
    await this.myAdvertisementsLink.click();
  }

  card(id) {
    return this.cards.filter({
      has: this.page.locator(
        `a[href="/advertisements/${id}"]`
      ),
    });
  }

  cardTitle(id) {
    return this.card(id).locator(
      '[data-marker="my-ad-card-title"]'
    );
  }

  advertisement(title) {
    return this.cards
      .locator('[data-marker="my-ad-card-title"]')
      .filter({
        has: this.page.getByText(title, {
          exact: true,
        }),
      });
  }
}