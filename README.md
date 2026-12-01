# UI-тесты Testboard

Практическая работа по архитектуре UI-тестов.
Тесты написаны на JavaScript с использованием Playwright.

## Что сделано

- Вынесены локаторы и действия в Page Object.
- Добавлена авторизация через API и фикстура authedPage.
- Использован паттерн AAA (Arrange, Act, Assert).
- Реализованы два теста:
  - проверка ошибок при отправке пустой формы входа;
  - вход через API и проверка email в профиле.

## Подготовка к запуску

Установить зависимости:

```bash
npm ci
npx playwright install chromium
```

Создать файл `.env` на основе `.env.example` и указать
email и пароль учебного аккаунта.

## Запуск тестов

Все тесты:

```bash
npm test -- tests/practice
```

Каждый тест отдельно:

```bash
npm test -- tests/practice -g "пустая форма"
npm test -- tests/practice -g "вход через API"
```

Повторный запуск:

```bash
npm test -- tests/practice --repeat-each=3
```

Просмотр отчёта:

```bash
npm run report
```

## Результаты

Оба теста успешно прошли отдельно.
При трёхкратном запуске получено 6 passed.