-- Release metadata for Tonezen 0.26.1.

INSERT INTO app_versions (version, changelog_ru, released_at)
VALUES (
  '0.26.1',
  ARRAY[
    'Исправлено зависание Android на заставке при обновлении сессии после холодного запуска.',
    'Ускорен доступ к скачанным аудиокнигам и музыке без ожидания сети и фоновой проверки файлов.',
    'Сохранён новый локальный прогресс прослушивания при получении запоздавших ответов синхронизации.'
  ]::text[],
  '2026-10-15T07:57:53.538Z'::timestamptz
)
ON CONFLICT (version) DO UPDATE
SET changelog_ru = EXCLUDED.changelog_ru,
    released_at = EXCLUDED.released_at;
