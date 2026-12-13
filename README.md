# Ryton Studio

Воспроизведение лендинга Ryton Studio по референсам: тёмная тема, адаптивные сетки карточек, светящиеся Canvas-снежинки и интерактивный чат с переходом в Telegram.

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
- `src/snow.js` — оптимизированная Canvas-анимация с кэшированными спрайтами частиц.
- `src/chat.js` — открытие/закрытие чата и подготовка сообщения для Telegram.
- `public/emoji/` — локальные 3D-иконки Fluent Emoji (лицензия MIT в `LICENSE.txt`).

Шрифт Roboto поставляется локально через `@fontsource/roboto`. Анимации учитывают `prefers-reduced-motion`, а Canvas останавливает отрисовку в неактивной вкладке.
