import type { Chapter, FlatLesson } from '../types'
import { chapter1 } from './ch1-first-call'
import { chapter2 } from './ch2-making-a-call'
import { chapter3 } from './ch3-through-the-network'
import { chapter4 } from './ch4-media-and-nat'
import { chapter5 } from './ch5-attack-and-defense'
import { chapter6 } from './ch6-sip-today'

export const chapters: Chapter[] = [chapter1, chapter2, chapter3, chapter4, chapter5, chapter6]

export const lessons: FlatLesson[] = chapters.flatMap((chapter, ci) =>
  chapter.lessons.map((lesson, index) => ({
    ...lesson,
    chapter,
    index,
    globalIndex: chapters.slice(0, ci).reduce((n, c) => n + c.lessons.length, 0) + index,
  })),
)

export const lessonBySlug = new Map(lessons.map((l) => [l.slug, l]))

export const totalMinutes = lessons.reduce((n, l) => n + l.minutes, 0)
