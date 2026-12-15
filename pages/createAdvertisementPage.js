export class CreateAdvertisementPage {
  constructor(page) {
    this.page = page;

    this.titleInput = page.locator(
      '[data-marker="title-input"]'
    );

    this.descriptionInput = page.locator(
      '[data-marker="description-input"]'
    );

    this.priceInput = page.locator(
      '[data-marker="price-input"]'
    );

    this.multipleQuantity = page.locator(
      '[data-marker="quantity-toggle"]'
    );

    this.quantityInput = page.locator(
      '[data-marker="quantity-input"]'
    );

    this.photoInput = page.locator(
      '[data-marker="photo-input"]'
    );

    this.photoPreview = page.locator(
      '[data-marker="new-photo-preview-0"] img'
    );

    this.publishButton = page.locator(
      '[data-marker="submit-button"]'
    );

    this.cancelButton = page.locator(
      '[data-marker="cancel-button"]'
    );

    this.titleError = page.locator(
      '[data-marker="title-error"]'
    );

    this.descriptionError = page.locator(
      '[data-marker="description-error"]'
    );

    this.photoError = page.locator(
      '[data-marker="photo-error"]'
    );

    this.priceError = page.locator(
      '[data-marker="price-error"]'
    );

    this.quantityError = page.locator(
      '[data-marker="quantity-error"]'
    );
  }

  async open() {
    await this.page.goto('/advertisements/create');
  }

  async fillForm(data) {
    await this.titleInput.fill(data.title);
    await this.descriptionInput.fill(data.description);
    await this.priceInput.fill(String(data.price));

    if (data.quantity > 1) {
      await this.multipleQuantity.click();
      await this.quantityInput.fill(String(data.quantity));
    }

    await this.photoInput.setInputFiles(data.photo);
  }

  async publish() {
    await this.publishButton.click();
  }
}