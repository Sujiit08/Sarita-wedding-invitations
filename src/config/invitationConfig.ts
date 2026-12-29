export interface WeddingEvent {
  id: string;
  title: string;
  displayDate: string;
  startIso: string;
  venue: string;
  timeLabel?: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  subtitle: string;
  alt: string;
  variant: 'haldi' | 'mehendi' | 'sangeet' | 'varmala' | 'phere';
  palette: {
    skyTop: string;
    skyBottom: string;
    accent: string;
    deep: string;
  };
}

export interface ResponsiveImageAsset {
  src: string;
  sm: string;
  srcSet: string;
  width: number;
  height: number;
}

export const ART_ASSETS = {
  templeDoorsClosed: '/src/assets/images/temple_doors_closed.webp',
  templeDoorsClosedSm: '/src/assets/images/temple_doors_closed_sm.webp',
  heroRamMandir: '/src/assets/images/hero_ram_mandir.webp',
  heroMountainsBg: '/src/assets/images/hero_mountains_bg.webp',
  heroTempleLayer: '/src/assets/images/hero_temple_layer.webp',
  peacockPillarsBg: '/src/assets/images/peacock_pillars_bg.webp',
  mandapStoryBg: '/src/assets/images/mandap_story_bg.webp',
  couplePortrait: '/src/assets/images/couple_wedding_portrait.webp',
  elephantLotusClosing: '/src/assets/images/elephant_lotus_closing.webp',
} as const;

export const RESPONSIVE_IMAGES: Record<
  | 'templeDoorsClosed'
  | 'heroRamMandir'
  | 'heroMountainsBg'
  | 'heroTempleLayer'
  | 'peacockPillarsBg'
  | 'mandapStoryBg'
  | 'couplePortrait'
  | 'elephantLotusClosing',
  ResponsiveImageAsset
> = {
  templeDoorsClosed: {
    src: '/src/assets/images/temple_doors_closed.webp',
    sm: '/src/assets/images/temple_doors_closed_sm.webp',
    srcSet: '/src/assets/images/temple_doors_closed_sm.webp 460w, /src/assets/images/temple_doors_closed.webp 720w',
    width: 720,
    height: 1290,
  },
  heroRamMandir: {
    src: '/src/assets/images/hero_ram_mandir.webp',
    sm: '/src/assets/images/hero_ram_mandir_sm.webp',
    srcSet: '/src/assets/images/hero_ram_mandir_sm.webp 460w, /src/assets/images/hero_ram_mandir.webp 720w',
    width: 720,
    height: 1290,
  },
  heroMountainsBg: {
    src: '/src/assets/images/hero_mountains_bg.webp',
    sm: '/src/assets/images/hero_mountains_bg_sm.webp',
    srcSet: '/src/assets/images/hero_mountains_bg_sm.webp 460w, /src/assets/images/hero_mountains_bg.webp 720w',
    width: 720,
    height: 1290,
  },
  heroTempleLayer: {
    src: '/src/assets/images/hero_temple_layer.webp',
    sm: '/src/assets/images/hero_temple_layer_sm.webp',
    srcSet: '/src/assets/images/hero_temple_layer_sm.webp 460w, /src/assets/images/hero_temple_layer.webp 720w',
    width: 720,
    height: 1290,
  },
  peacockPillarsBg: {
    src: '/src/assets/images/peacock_pillars_bg.webp',
    sm: '/src/assets/images/peacock_pillars_bg_sm.webp',
    srcSet: '/src/assets/images/peacock_pillars_bg_sm.webp 460w, /src/assets/images/peacock_pillars_bg.webp 720w',
    width: 720,
    height: 1290,
  },
  mandapStoryBg: {
    src: '/src/assets/images/mandap_story_bg.webp',
    sm: '/src/assets/images/mandap_story_bg_sm.webp',
    srcSet: '/src/assets/images/mandap_story_bg_sm.webp 460w, /src/assets/images/mandap_story_bg.webp 720w',
    width: 720,
    height: 1290,
  },
  couplePortrait: {
    src: '/src/assets/images/couple_wedding_portrait.webp',
    sm: '/src/assets/images/couple_wedding_portrait_sm.webp',
    srcSet: '/src/assets/images/couple_wedding_portrait_sm.webp 520w, /src/assets/images/couple_wedding_portrait.webp 864w',
    width: 864,
    height: 580,
  },
  elephantLotusClosing: {
    src: '/src/assets/images/elephant_lotus_closing.webp',
    sm: '/src/assets/images/elephant_lotus_closing_sm.webp',
    srcSet: '/src/assets/images/elephant_lotus_closing_sm.webp 460w, /src/assets/images/elephant_lotus_closing.webp 720w',
    width: 720,
    height: 964,
  },
};

export const INVITATION_CONFIG = {
  page: {
    title: 'Kishan weds Sarita · Ram Mandir Classic',
    themeColor: '#fff0e1',
  },
  timeZone: 'Asia/Kolkata',
  couple: {
    first: 'Kishan',
    second: 'Sarita',
    joiningWord: '&',
  },
  invocation: {
    lines: [
      'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।',
      'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥',
    ],
  },
  family: {
    blessingsHeading: 'With The Heavenly Blessings From',
    blessingsLines: [
      'Karunakar and Durgavati',
      '& Beloved Elders of Both Families',
    ],
    invitationText: [
      'With immense joy and happiness,',
      'we invite you and your family to celebrate the wedding of',
    ],
    groom: {
      name: 'Kishan',
      lines: ['Beloved Groom'],
    },
    joiningWord: 'with',
    bride: {
      name: 'Sarita',
      lines: ['Daughter of Karunakar and Durgavati'],
    },
  },
  schedule: {
    heading: 'A Journey of Celebration',
    subheading: 'Mark Your Calendars, We Can’t Wait to Celebrate',
  },
  events: [
    {
      id: 'haldi',
      title: 'Haldi',
      displayDate: 'Thu, 22 Apr 2027',
      startIso: '2027-04-22T10:00:00+05:30',
      venue: 'MGM Hall, Kasheli, Maharashtra',
      timeLabel: '22 April 2027',
    },
    {
      id: 'mehendi',
      title: 'Mehendi',
      displayDate: 'Fri, 23 Apr 2027',
      startIso: '2027-04-23T16:00:00+05:30',
      venue: 'MGM Hall, Kasheli, Maharashtra',
      timeLabel: '23 April 2027',
    },
    {
      id: 'sangeet',
      title: 'Sangeet',
      displayDate: 'Sat, 24 Apr 2027',
      startIso: '2027-04-24T19:00:00+05:30',
      venue: 'MGM Hall, Kasheli, Maharashtra',
      timeLabel: '24 April 2027',
    },
    {
      id: 'wedding',
      title: 'Wedding',
      displayDate: '25–26 April 2027',
      startIso: '2027-04-25T00:00:00+05:30',
      venue: 'MGM Hall, Kasheli, Maharashtra',
      timeLabel: 'Sun–Mon, 25–26 Apr',
    },
  ] as WeddingEvent[],
  story: {
    headingTop: 'Meet the',
    headingBottom: 'BRIDE & GROOM',
    text: 'Our hearts are full and our smiles wide, as two families come together in celebration and blessing! We’re ready to make memories that last a lifetime, and they’ll be incomplete without you by our side. Come celebrate our love, share our joy, eat till you can’t move and help us make these days a beautiful, laughter-filled blur we’ll never forget!',
  },
  gallery: {
    headingTop: 'A little glimpse of',
    headingBottom: 'our forever',
    photos: [
      {
        id: 'haldi-moment',
        title: 'Haldi Morning',
        subtitle: '22 April 2027',
        alt: 'Haldi ceremony sunlit marigold illustration',
        variant: 'haldi',
        palette: {
          skyTop: '#fff3cf',
          skyBottom: '#f7d588',
          accent: '#d98a1c',
          deep: '#6e3704',
        },
      },
      {
        id: 'mehendi-moment',
        title: 'Mehendi Bloom',
        subtitle: '23 April 2027',
        alt: 'Mehendi henna and lotus illustration',
        variant: 'mehendi',
        palette: {
          skyTop: '#eef3e3',
          skyBottom: '#d7e2c3',
          accent: '#5d7c4c',
          deep: '#3e2715',
        },
      },
      {
        id: 'sangeet-moment',
        title: 'Sangeet Night',
        subtitle: '24 April 2027',
        alt: 'Sangeet evening lanterns and music illustration',
        variant: 'sangeet',
        palette: {
          skyTop: '#2a1d32',
          skyBottom: '#6a3829',
          accent: '#f0b857',
          deep: '#fff0d2',
        },
      },
      {
        id: 'varmala-moment',
        title: 'Sacred Varmala',
        subtitle: '25 April 2027',
        alt: 'Varmala rose and jasmine garlands illustration',
        variant: 'varmala',
        palette: {
          skyTop: '#fbe6dc',
          skyBottom: '#e8b99e',
          accent: '#b84b2a',
          deep: '#5f250f',
        },
      },
      {
        id: 'phere-moment',
        title: 'Seven Vows',
        subtitle: '25–26 April 2027',
        alt: 'Sacred wedding fire and lotus illustration',
        variant: 'phere',
        palette: {
          skyTop: '#fff1db',
          skyBottom: '#f0c993',
          accent: '#c85a1c',
          deep: '#5f250f',
        },
      },
    ] as GalleryPhoto[],
  },
  venue: {
    heading: 'Looking forward to seeing you',
    name: 'MGM Hall, Kasheli',
    address: 'MGM Hall, Kasheli, Maharashtra',
    mapQuery: 'MGM Memorial Banquet Hall, Kasheli, Bhiwandi, Thane, Maharashtra 421302',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=MGM%20Memorial%20Banquet%20Hall%2C%20Kasheli%2C%20Bhiwandi%2C%20Maharashtra%20421302&t=&z=15&ie=UTF8&iwloc=&output=embed',
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=MGM+Memorial+Banquet+Hall%2C+Kasheli%2C+Bhiwandi%2C+Thane%2C+Maharashtra+421302&travelmode=driving',
  },
  rsvp: {
    heading: 'Please confirm your presence',
    maxGuests: 50,
    whatsappNumber: '919930964404',
    displayPhone: '9930964404',
    messageIntro: 'Hi! I’d like to RSVP for Kishan & Sarita’s wedding.',
  },
  countdown: {
    targetIso: '2027-04-25T00:00:00+05:30',
    displayDate: '25–26 April 2027 · MGM Hall, Kasheli',
    heading: 'Countdown',
    afterStartHeading: 'Time since',
  },
  calendar: {
    title: 'Kishan & Sarita Wedding',
    description:
      'Join us in celebrating the royal wedding of Kishan & Sarita on 25–26 April 2027 at MGM Hall, Kasheli, Maharashtra.',
    location: 'MGM Hall, Kasheli, Maharashtra',
    startDate: '20270425',
    endDateExclusive: '20270427',
    filename: 'kishan-sarita-wedding.ics',
  },
  closing: {
    line: 'With love',
    names: 'Kishan & Sarita',
    note: 'We can’t wait to celebrate with you.',
  },
  share: {
    title: 'Kishan weds Sarita',
    text: 'You are invited to the wedding celebrations of Kishan and Sarita, 25–26 April 2027 at MGM Hall, Kasheli, Maharashtra.',
  },
} as const;
