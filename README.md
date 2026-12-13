# Ubilart Production

Лендинг Ubilart Production: тёмная тема, сменяющиеся названия направлений в Hero, адаптивные сетки карточек, светящиеся Canvas-снежинки и интерактивный чат с переходом в Telegram.

## Запуск

```bash
npm install
npm run dev
```

Сборка и локальный просмотр production-версии:

```bash
npm run build
npm run preview
```

## Структура

- `index.html` — семантическая разметка Hero, блока «О нашей работе» и чата.
- `src/styles.css` — геометрия, типографика, свечения, анимации и адаптивные состояния.
- `src/brand-rotator.js` — плавная смена названий Ubilart каждые 4 секунды.
- `src/snow.js` — оптимизированная Canvas-анимация с кэшированными спрайтами частиц.
- `src/chat.js` — открытие/закрытие чата и подготовка сообщения для Telegram.
- `public/emoji/` — локальные 3D-иконки Fluent Emoji (лицензия MIT в `LICENSE.txt`).

Шрифт Roboto поставляется локально через `@fontsource/roboto`. Анимации учитывают `prefers-reduced-motion`, а таймеры и Canvas останавливаются в неактивной вкладке.
