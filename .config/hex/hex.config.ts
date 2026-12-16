import { defineHexConfig } from "@hex/commands"

// Deterministic post-processing matching erikfrish-voice style rules:
// - no ellipses ("...", "…", "..") from speech pauses
// - no trailing period (keep ? and !)
// - "--" instead of em/en-dash, "е" instead of "ё"
// - straight double quotes instead of guillemets/curly quotes
// - lowercase leading/mid-sentence common Russian words while preserving proper nouns

const MID_SENTENCE_LOWER: Record<string, true> = {
  И: true, А: true, Но: true, Или: true, Да: true, Ну: true, То: true,
  Не: true, Ни: true, Же: true, Бы: true, Ли: true,
  В: true, Во: true, На: true, С: true, Со: true, К: true, Ко: true,
  По: true, За: true, Из: true, От: true, До: true, У: true, О: true,
  Об: true, Про: true, При: true, Для: true, Без: true, Под: true,
  Над: true, Через: true, После: true, Перед: true,
  Я: true, Ты: true, Он: true, Она: true, Оно: true, Они: true,
  Мы: true, Вы: true, Мне: true, Меня: true, Тебе: true, Его: true,
  Ее: true, Их: true, Нам: true, Вам: true, Себя: true, Себе: true,
  Это: true, Этот: true, Эта: true, Эти: true, Тот: true, Та: true,
  Те: true, Все: true, Весь: true, Вся: true, Сам: true, Сама: true,
  Сами: true, Такой: true, Какой: true, Который: true, Что: true,
  Кто: true, Где: true, Куда: true, Откуда: true, Зачем: true,
  Почему: true, Как: true, Когда: true, Если: true, Чтобы: true,
  Хотя: true, Пока: true, Потому: true,
  Так: true, Там: true, Тут: true, Здесь: true, Сейчас: true,
  Теперь: true, Потом: true, Тогда: true, Уже: true, Еще: true,
  Тоже: true, Также: true, Просто: true, Вообще: true, Вроде: true,
  Можно: true, Нужно: true, Надо: true, Очень: true, Более: true,
  Менее: true, Только: true, Даже: true, Либо: true, Будет: true,
  Было: true, Была: true, Были: true, Есть: true, Нет: true,
}

function toErikfrishStyle(input: string): string {
  let text = input.trim()
  if (!text) return text

  // е instead of ё
  text = text.replaceAll("ё", "е").replaceAll("Ё", "Е")

  // strip ellipses ("…", "...", "..") produced by speech pauses
  text = text.replace(/\s*(?:…|\.{2,})\s*/g, " ")

  // "--" instead of typographic dashes
  text = text.replace(/\s*[—–]\s*/g, " -- ")

  // straight double quotes instead of guillemets / typographic quotes
  text = text.replace(/[«»“”„]/g, '"')

  // collapse extra spaces and drop trailing period (keep ? and !)
  text = text.replace(/[ \t]{2,}/g, " ").trim()
  text = text.replace(/\.\s*$/, "").trim()
  if (!text) return ""

  // lowercase stray capitals on common Russian words (start or mid-sentence),
  // leaving proper nouns, names, products, greetings, and acronyms untouched
  text = text.replace(/(^|[\s,;(])([А-Я][а-я]+)(?=[\s,;:.!?)]|$)/g, (match, prefix, word) =>
    MID_SENTENCE_LOWER[word] ? prefix + word.toLowerCase() : match
  )

  return text
}

export default defineHexConfig({
  transformations: {
    "erikfrish-style": {
      name: "erikfrish style",
      description:
        'No ellipses, no trailing period, "--" instead of em-dash, "е" instead of "ё", straight quotes, consistent lowercase',
      transform: (text) => toErikfrishStyle(text),
    },
  },
})
