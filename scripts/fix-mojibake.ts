import { PrismaClient } from '@prisma/client'
import { fixMojibake } from '../lib/text-normalize'

const prisma = new PrismaClient()

const aboutFields = [
  'hero_title_en',
  'hero_subtitle_en',
  'hero_desc_en',
  'hero_title_hy',
  'hero_subtitle_hy',
  'hero_desc_hy',
  'story_title_en',
  'story_body_en',
  'story_title_hy',
  'story_body_hy',
  'mission_title_en',
  'mission_body_en',
  'mission_title_hy',
  'mission_body_hy',
  'vision_title_en',
  'vision_body_en',
  'vision_title_hy',
  'vision_body_hy',
  'values_title_en',
  'values_title_hy',
  'value_1_title_en',
  'value_1_body_en',
  'value_1_title_hy',
  'value_1_body_hy',
  'value_2_title_en',
  'value_2_body_en',
  'value_2_title_hy',
  'value_2_body_hy',
  'value_3_title_en',
  'value_3_body_en',
  'value_3_title_hy',
  'value_3_body_hy',
  'stat_1_value',
  'stat_1_label_en',
  'stat_1_label_hy',
  'stat_2_value',
  'stat_2_label_en',
  'stat_2_label_hy',
  'stat_3_value',
  'stat_3_label_en',
  'stat_3_label_hy',
  'cta_title_en',
  'cta_body_en',
  'cta_button_en',
  'cta_title_hy',
  'cta_body_hy',
  'cta_button_hy'
]

const homeFields = [
  'hero_title_en',
  'hero_subtitle_en',
  'hero_desc_en',
  'hero_title_hy',
  'hero_subtitle_hy',
  'hero_desc_hy',
  'stat_1_value',
  'stat_1_label_en',
  'stat_1_label_hy',
  'stat_2_value',
  'stat_2_label_en',
  'stat_2_label_hy',
  'stat_3_value',
  'stat_3_label_en',
  'stat_3_label_hy'
]

const newsFields = [
  'title_en',
  'content_en',
  'title_hy',
  'content_hy',
  'category'
]

function buildUpdates<T extends Record<string, unknown>>(row: T, fields: string[]) {
  const updates: Record<string, string> = {}
  for (const field of fields) {
    const value = row[field]
    if (typeof value !== 'string') continue
    const fixed = fixMojibake(value)
    if (fixed !== value) updates[field] = fixed
  }
  return updates
}

async function run() {
  let fixedCount = 0

  const aboutRows = await prisma.aboutPage.findMany()
  for (const row of aboutRows) {
    const updates = buildUpdates(row as Record<string, unknown>, aboutFields)
    if (Object.keys(updates).length > 0) {
      await prisma.aboutPage.update({ where: { id: row.id }, data: updates })
      fixedCount += 1
    }
  }

  const homeRows = await prisma.homeSettings.findMany()
  for (const row of homeRows) {
    const updates = buildUpdates(row as Record<string, unknown>, homeFields)
    if (Object.keys(updates).length > 0) {
      await prisma.homeSettings.update({ where: { id: row.id }, data: updates })
      fixedCount += 1
    }
  }

  const newsRows = await prisma.news.findMany()
  for (const row of newsRows) {
    const updates = buildUpdates(row as Record<string, unknown>, newsFields)
    if (Object.keys(updates).length > 0) {
      await prisma.news.update({ where: { id: row.id }, data: updates })
      fixedCount += 1
    }
  }

  console.log(`Encoding fixes applied: ${fixedCount}`)
}

run()
  .catch((error) => {
    console.error('Fix mojibake failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
