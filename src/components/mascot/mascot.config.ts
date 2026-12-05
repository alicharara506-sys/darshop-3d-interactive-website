// Poses regenerated in high resolution (2026-11-20): 640 × 960 (2:3), all aligned to the same feet line.
const dimensions = { width: 640, height: 960 }

// Bump POSE_VERSION whenever the pose pictures are replaced, so browsers fetch the new files.
export const POSE_VERSION = '4' // 2026-11-25: building-materials now says 50 KG (earlier: belt fix + brand orange)
// Each pose also has a full-size 1024 × 1536 file (-hd), for sharp-screen phones (2026-11-24).
const pose = (name: string, en: string, ar: string, fr: string) => ({
  src: `/mascot/${name}.webp?v=${POSE_VERSION}`,
  srcSet: `/mascot/${name}.webp?v=${POSE_VERSION} 640w, /mascot/${name}-hd.webp?v=${POSE_VERSION} 1024w`,
  alt: { en, ar, fr },
  ...dimensions,
})

export const MASCOT_POSES = {
  idle: pose('idle', 'Mr. DAR, smiling with his hands on his hips', 'مستر دار مبتسم وحاطط إيديه ع خصره', 'Mr. DAR sourit, les mains sur les hanches'),
  wave: pose('wave', 'Mr. DAR waving hello', 'مستر دار عم يلوّح بإيده', 'Mr. DAR fait signe de la main'),
  point: pose('point', 'Mr. DAR pointing toward the categories', 'مستر دار عم يدلّ عالفئات', 'Mr. DAR montre les catégories'),
  // The same pointing pose drawn the other way (2026-12-05), not flipped, so the DAR mark stays readable.
  'point-right': pose('point-right', 'Mr. DAR pointing toward the categories', 'مستر دار عم يدلّ عالفئات', 'Mr. DAR montre les catégories'),
  'thumbs-up': pose('thumbs-up', 'Mr. DAR giving a thumbs-up', 'مستر دار رافع إبهامه', 'Mr. DAR lève le pouce'),
  'head-scratch': pose('head-scratch', 'Mr. DAR scratching his head', 'مستر دار عم يحكّ راسه ويفكّر', 'Mr. DAR se gratte la tête'),
  tools: pose('tools', 'Mr. DAR holding a cordless drill', 'مستر دار حامل مثقاب لاسلكي', 'Mr. DAR tient une perceuse sans fil'),
  electrical: pose('electrical', 'Mr. DAR holding a voltage tester and a coil of cable', 'مستر دار حامل فاحص كهربا ولفّة كابل', 'Mr. DAR tient un testeur de tension et une bobine de câble'),
  plumbing: pose('plumbing', 'Mr. DAR holding a pipe wrench and a pipe elbow', 'مستر دار حامل مفتاح مواسير وكوع ماسورة', 'Mr. DAR tient une clé à tuyau et un coude'),
  'building-materials': pose('building-materials', 'Mr. DAR carrying a bag of cement', 'مستر دار حامل كيس إسمنت ع كتفه', 'Mr. DAR porte un sac de ciment'),
  appliances: pose('appliances', 'Mr. DAR holding up an electric kettle', 'مستر دار حامل غلّاية كهربا', 'Mr. DAR tient une bouilloire électrique'),
  paint: pose('paint', 'Mr. DAR holding a paint roller and bucket', 'مستر دار حامل رول وطلّاية دهان', 'Mr. DAR tient un rouleau et un seau de peinture'),
}

export type MascotPose = keyof typeof MASCOT_POSES
export type MascotLocale = keyof typeof MASCOT_POSES.idle.alt

export const MASCOT_VIDEO = [
  { src: '/mascot/idle-loop.webm', type: 'video/webm' },
  { src: '/mascot/idle-loop.mp4', type: 'video/mp4' },
] as const

export type MascotVideoSources = ReadonlyArray<(typeof MASCOT_VIDEO)[number]>
