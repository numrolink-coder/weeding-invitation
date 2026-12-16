export type EventKey = 'barat' | 'walima';
export type InvitationMode = 'both' | EventKey;
export type StoryFx = 'fade' | 'nature' | 'soft' | 'arch';
export type NameFontKey = 'great-vibes' | 'alex-brush' | 'cormorant-italic' | 'pinyon-script';

export const NAME_FONT_OPTIONS: { value: NameFontKey; label: string }[] = [
  { value: 'great-vibes', label: 'Great Vibes (Flowing Script)' },
  { value: 'alex-brush', label: 'Alex Brush (Signature Brush)' },
  { value: 'cormorant-italic', label: 'Cormorant Garamond (Editorial Italic)' },
  { value: 'pinyon-script', label: 'Pinyon Script (Classic Formal)' },
];

export interface TimelineMilestone {
  time: string;
  title: string;
  note: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface DepartureInfo {
  time: string;
  place: string;
  city: string;
  mapQuery: string;
}

export interface ContactInfo {
  name: string;
  phone: string;
}

export interface WeddingEventConfig {
  label: string;
  urdu?: string;
  groom?: string;
  bride?: string;
  footerName?: string;
  hashtag?: string;
  nameFont?: NameFontKey;
  start: string;
  end: string;
  weekday: string;
  time: string;
  venue: string;
  address: string;
  mapsLink?: string;
  mapQuery: string;
  inviteLine: string;
  heroHost?: string;
  heroSubtitle?: string;
  dayIntroNames?: string;
  dayIntroText?: string;
  after?: string;
  heroImage: string;
  heroAlt: string;
  story?: StoryChapter[];
  footerPhoto?: string;
  footerPhotoAlt?: string;
  families?: FamiliesBlessing;
  departure?: DepartureInfo;
  contact?: ContactInfo;
  faq?: FaqItem[];
  timeline: TimelineMilestone[];
}

export interface StoryChapter {
  img: string;
  fx: StoryFx;
  label: string;
  title: string;
  text: string;
  closing?: string;
}

export interface FamiliesBlessing {
  duaArabic: string;
  duaEnglish: string;
  message: string;
  signoff: string;
}

export interface InvitationConfig {
  groom: string;
  bride: string;
  footerName?: string;
  nameFont?: NameFontKey;
  hashtag?: string;
  musicUrl?: string;
  footerPhoto: string;
  footerPhotoAlt: string;
  events: Record<EventKey, WeddingEventConfig>;
  story: StoryChapter[];
  families: FamiliesBlessing;
  sharedFaq: FaqItem[];
}

export const GENERATED_ASSETS = {
  baratHero: '/assets/aistudio/image_bd673e22.png',
  walimaHero: '/src/assets/images/hero_walima_sunset_1796581665457.jpg',
  storyOne: '/assets/aistudio/our_story_33660884.jfif',
  storyTwo: '/assets/aistudio/chapter_two_b127597b.jfif',
  storyThree: '/assets/aistudio/our_people_58ef26ae.jfif',
  familyFooter: '/assets/aistudio/fotter_family_40fde14a.jfif',
} as const;

const DEFAULT_STORY_CHAPTERS: StoryChapter[] = [
  {
    img: GENERATED_ASSETS.storyOne,
    fx: 'fade',
    label: 'Chapter one',
    title: 'With your blessings,',
    text: 'starting a new journey',
  },
  {
    img: GENERATED_ASSETS.storyTwo,
    fx: 'nature',
    label: 'Chapter two',
    title: 'A new chapter',
    text: 'Hand in hand, we step into a new journey — a home to build, a life to share, and every tomorrow to begin together, with your duas beside us.',
  },
  {
    img: GENERATED_ASSETS.storyThree,
    fx: 'soft',
    label: 'Chapter three',
    title: 'Our people',
    text: 'Every happy memory we have, our friends and family were part of it — the laughter, the late nights, the dua in every goodbye. This day is not complete without you.',
    closing: 'We are waiting for you.',
  },
];

const DEFAULT_FAMILIES_BLESSING: FamiliesBlessing = {
  duaArabic: 'بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
  duaEnglish:
    'May Allah bless you both, shower His blessings upon you, and unite you in goodness.',
  message:
    'With grateful hearts and the blessings of Allah, our families warmly invite you to share in the joy of this union. Your presence and your duas mean the world to us.',
  signoff: 'The family of Ahmad Asfand Yar',
};

export const DEFAULT_INVITATION_CONFIG: InvitationConfig = {
  groom: 'Ahmad Asfand Yar',
  bride: '',
  footerName: 'Ahmad Asfand Yar',
  nameFont: 'cormorant-italic',
  hashtag: "#Ahmad'sWedding",
  musicUrl: '',
  footerPhoto: GENERATED_ASSETS.familyFooter,
  footerPhotoAlt: 'The family of Ahmad Asfand Yar',
  events: {
    barat: {
      label: 'Mehndi',
      urdu: '',
      groom: 'Ahmad Asfand Yar',
      bride: '',
      footerName: 'Mrs. Ajmal Khattak & Family',
      hashtag: "#Ahmad'sWedding",
      nameFont: 'cormorant-italic',
      start: '2026-12-28T19:00:00+05:00',
      end: '2026-12-28T23:00:00+05:00',
      weekday: 'Monday',
      time: '7:00 PM',
      venue: '271E, P.S.I.C',
      address: 'Multan',
      mapsLink: '',
      mapQuery: '271E, P.S.I.C, Multan',
      inviteLine: 'invites you to join his',
      heroHost: 'Mrs. Ajmal Khattak',
      heroSubtitle: 'Cordially invites you to the Mehndi of her beloved Son',
      dayIntroNames: 'Ahmad Asfand Yar',
      dayIntroText:
        'Together with her family, Mrs. Ajmal Khattak invites you to join the Mehndi of her beloved son',
      after: 'reception to follow',
      heroImage: GENERATED_ASSETS.baratHero,
      heroAlt: 'Ahmad Asfand Yar in the garden',
      story: DEFAULT_STORY_CHAPTERS.map((chapter) => ({ ...chapter })),
      footerPhoto: GENERATED_ASSETS.familyFooter,
      footerPhotoAlt: 'The family of Ahmad Asfand Yar',
      families: {
        ...DEFAULT_FAMILIES_BLESSING,
        signoff: 'The Family Of Mrs. Ajmal Khattak',
      },
      contact: {
        name: 'Dr. Khurram Farhad Khattak',
        phone: '+92 333 5245661',
      },
      faq: [
        {
          q: 'What time should we arrive?',
          a: 'Please arrive by 7:00 PM for dinner and the Mehndi festivities.',
        },
        {
          q: 'Is there parking at the venue?',
          a: 'Yes, parking is available at the venue.',
        },
      ],
      timeline: [
        {
          time: '07:00 PM',
          title: 'Celebration',
          note: '',
        },
        {
          time: '7:30 PM',
          title: 'Rasm-e-Hina',
          note: '',
        },
        {
          time: '8:00 PM',
          title: 'Dinner',
          note: '',
        },
      ],
    },
    walima: {
      label: 'Walima Reception',
      urdu: '',
      groom: 'Ahmad Asfand Yar',
      bride: 'D/O Mushtaq Hussain',
      footerName: 'Mrs. Ajmal Khattak & Family',
      hashtag: "#Ahmad'sWedding",
      nameFont: 'cormorant-italic',
      start: '2026-12-30T19:00:00+05:00',
      end: '2026-12-30T23:00:00+05:00',
      weekday: 'Wednesday',
      time: '07:00 PM',
      venue: 'The Imperial by Grand Marquee',
      address: 'Multan',
      mapsLink: '',
      mapQuery: 'The Imperial by Grand Marquee, Multan',
      inviteLine: 'request the pleasure of your company at their',
      heroHost: 'Mrs. Ajmal Khattak',
      heroSubtitle: 'Cordially invites you to the Walima Reception of her beloved Son',
      dayIntroNames: 'Ahmad Asfand Yar',
      dayIntroText:
        'Together with her family, Mrs. Ajmal Khattak invites you to join the Walima Reception of her beloved son',
      after: '',
      heroImage: '',
      heroAlt: '',
      story: [],
      footerPhoto: '',
      footerPhotoAlt: '',
      families: {
        ...DEFAULT_FAMILIES_BLESSING,
        signoff: 'The Family of Mrs. Ajmal Khattak',
      },
      contact: {
        name: 'Dr. Khurram Farhad Khattak',
        phone: '+92 333 5245661',
      },
      faq: [
        {
          q: 'What time should we arrive?',
          a: 'Please arrive by 07:00 PM so you don’t miss a moment.',
        },
        {
          q: 'Is there parking at the venue?',
          a: 'Yes, parking is available on site.',
        },
      ],
      timeline: [
        {
          time: '07:00 PM',
          title: 'Walima Reception',
          note: 'The Imperial by Grand Marquee, Multan',
        },
      ],
    },
  },
  story: DEFAULT_STORY_CHAPTERS.map((chapter) => ({ ...chapter })),
  families: {
    ...DEFAULT_FAMILIES_BLESSING,
  },
  sharedFaq: [],
};
