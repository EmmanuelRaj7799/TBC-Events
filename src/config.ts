export type EventIconType =
  | 'sports'
  | 'bible'
  | 'carols'
  | 'eve'
  | 'christmas'
  | 'watchnight'
  | 'newyear';

export interface ChurchEvent {
  id: string;
  titleEn: string;
  titleTe: string;
  dateDisplayEn: string;
  dateDisplayTe: string;
  timeDisplayEn: string;
  timeDisplayTe: string;
  venueEn: string;
  venueTe: string;
  noteEn?: string;
  noteTe?: string;
  hostNoteEn?: string;
  hostNoteTe?: string;
  /** ISO 8601 string with +05:30 (IST) offset */
  startIso: string;
  /** Duration in minutes for "Completed" threshold & Calendar export */
  durationMinutes: number;
  directionsUrl: string;
  accentHex: string;
  accentSecondaryHex: string;
  accentLabel: string;
  iconType: EventIconType;
  isHighlight?: boolean;
}

export interface DailyVerse {
  day: number;
  referenceEn: string;
  referenceTe: string;
  textEn: string;
  textTe: string;
}

export const CONFIG = {
  churchName: 'Transfiguration Baptist Church',
  churchNameTe: 'ట్రాన్స్‌ఫిగరేషన్ బాప్టిస్ట్ చర్చ్',
  city: 'Hyderabad, India',
  cityTe: 'హైదరాబాద్, భారతదేశం',
  hosts: 'Pastor RAMESH & Mrs. SRIDEVI',
  hostsTitleCase: 'Pastor Ramesh & Mrs. Sridevi',
  hostsTe: 'పాస్టర్ రమేష్ & శ్రీమతి శ్రీదేవి',

  /** Replace with actual pastor WhatsApp number (with country code, digits only, e.g., "919849012345") */
  pastorWhatsAppDigits: '',
  /** Displayed contact label in footer */
  pastorPhonePlaceholder: '[PASTOR PHONE PLACEHOLDER]',

  /** YouTube background music video ID (from https://www.youtube.com/watch?v=ZiTaD6O9aJs) */
  youtubeMusicVideoId: 'ZiTaD6O9aJs',
  youtubeMusicUrl: 'https://www.youtube.com/watch?v=ZiTaD6O9aJs&list=RDZiTaD6O9aJs&start_radio=1',

  /** Replace with hosted MP3/OGG URL if desired; plays YouTube or procedural Web Audio carol otherwise */
  musicUrl: '',

  assets: {
    logoPng: '/assets/aistudio/image_d0f9219f.png',
    pastorsPhoto: '/assets/aistudio/image_b4adf738.png',
    fellowshipPhoto: '/assets/aistudio/image_a1c2639e.png',
  },

  churchCoordinates: {
    lat: 17.4503868,
    lng: 78.5401537,
    mapsUrl: 'https://maps.google.com/maps?q=17.4503868%2C78.5401537&z=17&hl=en',
  },

  palette: {
    midnightNavy: '#061433',
    royalNavy: '#0B2E7A',
    gold: '#D4AF37',
    goldHighlight: '#FFE08A',
    crimson: '#C8102E',
    emerald: '#0F7B4A',
    auroraTeal: '#2EC5CE',
    auroraViolet: '#7B4DFF',
    amber: '#FFB347',
    snowWhite: '#FFFFFF',
    skyBlue: '#CFE6F7',
  },

  shareTextPrefix:
    "You're invited! 🎄 Christmas Celebrations 2026 at Transfiguration Baptist Church — with love from Pastor Ramesh & Mrs. Sridevi.",

  events: [
    {
      id: 'sports-games',
      titleEn: 'SPORTS AND GAMES',
      titleTe: 'క్రీడలు మరియు ఆటలు',
      dateDisplayEn: 'Sunday, 6 December 2026',
      dateDisplayTe: 'ఆదివారం, 6 డిసెంబర్ 2026',
      timeDisplayEn: '2:30 PM',
      timeDisplayTe: 'మధ్యాహ్నం 2:30 గంటలకు',
      venueEn: "Sis. Ruth's House",
      venueTe: "సిస్టర్ రూత్ గారి ఇల్లు (Sis. Ruth's House)",
      startIso: '2026-12-06T14:30:00+05:30',
      durationMinutes: 180,
      directionsUrl: 'https://maps.app.goo.gl/F3fG94K436JbYbCd9?g_st=aw',
      accentHex: '#0F7B4A',
      accentSecondaryHex: '#34D399',
      accentLabel: 'Emerald',
      iconType: 'sports',
    },
    {
      id: 'bible-quiz',
      titleEn: 'BIBLE QUIZ — THE COMPLETE BOOK OF JUDGES',
      titleTe: 'బైబిల్ క్విజ్ — న్యాయాధిపతుల గ్రంథం (పూర్తి గ్రంథం)',
      dateDisplayEn: 'Sunday, 13 December 2026',
      dateDisplayTe: 'ఆదివారం, 13 డిసెంబర్ 2026',
      timeDisplayEn: '2:00 PM',
      timeDisplayTe: 'మధ్యాహ్నం 2:00 గంటలకు',
      venueEn: 'Church',
      venueTe: 'చర్చి (Church)',
      noteEn: 'Portion: Judges, Chapters 1–21 (complete book)',
      noteTe: 'భాగం: న్యాయాధిపతులు, అధ్యాయాలు 1–21 (పూర్తి గ్రంథం)',
      startIso: '2026-12-13T14:00:00+05:30',
      durationMinutes: 150,
      directionsUrl: 'https://maps.google.com/maps?q=17.4503868%2C78.5401537&z=17&hl=en',
      accentHex: '#7B4DFF',
      accentSecondaryHex: '#C4B5FD',
      accentLabel: 'Violet',
      iconType: 'bible',
    },
    {
      id: 'christmas-carols',
      titleEn: 'CHRISTMAS CAROLS',
      titleTe: 'క్రిస్మస్ క్యారల్స్',
      dateDisplayEn: 'Sunday, 20 December 2026',
      dateDisplayTe: 'ఆదివారం, 20 డిసెంబర్ 2026',
      timeDisplayEn: '9:00 PM',
      timeDisplayTe: 'రాత్రి 9:00 గంటలకు',
      venueEn: 'Starting from: Church',
      venueTe: 'ప్రారంభం: చర్చి (Starting from: Church)',
      startIso: '2026-12-20T21:00:00+05:30',
      durationMinutes: 180,
      directionsUrl: 'https://maps.google.com/maps?q=17.4503868%2C78.5401537&z=17&hl=en',
      accentHex: '#2EC5CE',
      accentSecondaryHex: '#99F6E4',
      accentLabel: 'Teal',
      iconType: 'carols',
    },
    {
      id: 'christmas-eve',
      titleEn: 'CHRISTMAS EVE CELEBRATION',
      titleTe: 'క్రిస్మస్ ఈవ్ వేడుక',
      dateDisplayEn: 'Wednesday, 23 December 2026',
      dateDisplayTe: 'బుధవారం, 23 డిసెంబర్ 2026',
      timeDisplayEn: '7:00 PM',
      timeDisplayTe: 'సాయంత్రం 7:00 గంటలకు',
      venueEn: "Pastor's House — Jain Balaji Buildings, Safilguda, E-Block 7F",
      venueTe: "పాస్టర్ గారి ఇల్లు — Jain Balaji Buildings, Safilguda, E-Block 7F",
      hostNoteEn: 'Hosted by Pastor Ramesh & Mrs. Sridevi',
      hostNoteTe: 'ఆతిథ్యం: పాస్టర్ రమేష్ & శ్రీమతి శ్రీదేవి',
      startIso: '2026-12-23T19:00:00+05:30',
      durationMinutes: 180,
      directionsUrl:
        'https://www.google.com/maps/search/?api=1&query=Jain+Balaji+Buildings,+Safilguda,+Hyderabad',
      accentHex: '#FFB347',
      accentSecondaryHex: '#FDE68A',
      accentLabel: 'Amber',
      iconType: 'eve',
    },
    {
      id: 'christmas-day',
      titleEn: 'CHRISTMAS DAY SERVICE',
      titleTe: 'క్రిస్మస్ దిన ఆరాధన',
      dateDisplayEn: 'Friday, 25 December 2026',
      dateDisplayTe: 'శుక్రవారం, 25 డిసెంబర్ 2026',
      timeDisplayEn: '9:00 AM',
      timeDisplayTe: 'ఉదయం 9:00 గంటలకు',
      venueEn: 'Church',
      venueTe: 'చర్చి (Church)',
      startIso: '2026-12-25T09:00:00+05:30',
      durationMinutes: 180,
      directionsUrl: 'https://maps.google.com/maps?q=17.4503868%2C78.5401537&z=17&hl=en',
      accentHex: '#C8102E',
      accentSecondaryHex: '#D4AF37',
      accentLabel: 'Crimson & Gold',
      iconType: 'christmas',
      isHighlight: true,
    },
    {
      id: 'watch-night',
      titleEn: 'WATCH NIGHT SERVICE',
      titleTe: 'వాచ్ నైట్ ఆరాధన',
      dateDisplayEn: 'Thursday, 31 December 2026',
      dateDisplayTe: 'గురువారం, 31 డిసెంబర్ 2026',
      timeDisplayEn: '9:00 PM',
      timeDisplayTe: 'రాత్రి 9:00 గంటలకు',
      venueEn: 'Church',
      venueTe: 'చర్చి (Church)',
      startIso: '2026-12-31T21:00:00+05:30',
      durationMinutes: 210,
      directionsUrl: 'https://maps.google.com/maps?q=17.4503868%2C78.5401537&z=17&hl=en',
      accentHex: '#1D4ED8',
      accentSecondaryHex: '#CFE6F7',
      accentLabel: 'Royal Navy & Silver',
      iconType: 'watchnight',
    },
    {
      id: 'new-year',
      titleEn: 'NEW YEAR SERVICE',
      titleTe: 'నూతన సంవత్సర ఆరాధన',
      dateDisplayEn: 'Friday, 1 January 2027',
      dateDisplayTe: 'శుక్రవారం, 1 జనవరి 2027',
      timeDisplayEn: '10:30 AM',
      timeDisplayTe: 'ఉదయం 10:30 గంటలకు',
      venueEn: 'Church',
      venueTe: 'చర్చి (Church)',
      startIso: '2027-01-01T10:30:00+05:30',
      durationMinutes: 150,
      directionsUrl: 'https://maps.google.com/maps?q=17.4503868%2C78.5401537&z=17&hl=en',
      accentHex: '#D4AF37',
      accentSecondaryHex: '#60A5FA',
      accentLabel: 'Gold & Sky Blue',
      iconType: 'newyear',
    },
  ] satisfies ChurchEvent[],

  dailyVerses: [
    {
      day: 1,
      referenceEn: 'Isaiah 9:6',
      referenceTe: 'యెషయా 9:6',
      textEn: 'For to us a child is born, to us a son is given; and the government shall be upon his shoulder, and his name shall be called Wonderful Counselor, Mighty God, Everlasting Father, Prince of Peace.',
      textTe: 'ఏలయనగా మనకు శిశువు పుట్టెను, మనకు కుమారుడు అనుగ్రహింపబడెను; ఆయన భుజముమీద రాజ్యభారముండును; ఆశ్చర్యకరుడు, ఆలోచనకర్త, బలవంతుడైన దేవుడు, నిత్యుడగు తండ్రి, సమాధానకర్తయగు అధిపతి అని ఆయనకు పేరు పెట్టబడును.',
    },
    {
      day: 6,
      referenceEn: 'Luke 2:11',
      referenceTe: 'లూకా 2:11',
      textEn: 'For unto you is born this day in the city of David a Saviour, which is Christ the Lord.',
      textTe: 'దావీదు పట్టణమందు నేడు రక్షకుడు మీ కొరకు పుట్టియున్నాడు, ఈయన ప్రభువైన క్రీస్తు.',
    },
    {
      day: 7,
      referenceEn: 'Matthew 1:23',
      referenceTe: 'మత్తయి 1:23',
      textEn: 'Behold, the virgin shall conceive and bear a son, and they shall call his name Immanuel — which means, God with us.',
      textTe: 'ఇదిగో కన్యక గర్భవతియై కుమారుని కనును, ఆయనకు ఇమ్మానుయేలు అను పేరు పెట్టుదురు; ఇమ్మానుయేలు అను మాటకు దేవుడు మనకు తోడని అర్థము.',
    },
    {
      day: 13,
      referenceEn: 'Psalm 119:105',
      referenceTe: 'కీర్తనలు 119:105',
      textEn: 'Your word is a lamp to my feet and a light to my path.',
      textTe: 'నీ వాక్యము నా పాదములకు దీపమును నా త్రోవకు వెలుగునై యున్నది.',
    },
    {
      day: 20,
      referenceEn: 'Luke 2:14',
      referenceTe: 'లూకా 2:14',
      textEn: 'Glory to God in the highest, and on earth peace among those with whom he is pleased!',
      textTe: 'సర్వోన్నతమైన స్థలములలో దేవునికి మహిమయు ఆయన కిష్టులైన మనుష్యులకు భూమిమీద సమాధానమును కలుగును గాక.',
    },
    {
      day: 23,
      referenceEn: 'John 1:14',
      referenceTe: 'యోహాను 1:14',
      textEn: 'And the Word became flesh and dwelt among us, and we have seen his glory, glory as of the only Son from the Father, full of grace and truth.',
      textTe: 'ఆ వాక్యము శరీరధారియై, కృపాసత్యసంపూర్ణుడుగా మనమధ్య నివసించెను; తండ్రివలన కలిగిన అద్వితీయకుమారుని మహిమవలె మనము ఆయన మహిమను కనుగొంటిమి.',
    },
    {
      day: 25,
      referenceEn: 'John 3:16',
      referenceTe: 'యోహాను 3:16',
      textEn: 'For God so loved the world, that he gave his only Son, that whoever believes in him should not perish but have eternal life.',
      textTe: 'దేవుడు లోకమును ఎంతో ప్రేమించెను; కాగా ఆయన తన అద్వితీయకుమారునిగా పుట్టిన వానియందు విశ్వాసముంచు ప్రతివాడును నశింపక నిత్యజీవము పొందునట్లు ఆయనను అనుగ్రహించెను.',
    },
    {
      day: 31,
      referenceEn: 'Psalm 65:11',
      referenceTe: 'కీర్తనలు 65:11',
      textEn: 'You crown the year with your bounty; your wagon tracks overflow with abundance.',
      textTe: 'నీ దయాళుత్వమును కిరీటముగా ధరింపజేసి సంవత్సరమును అలంకరించియున్నావు; నీ త్రోవలలో సమృద్ధి వర్షించుచున్నది.',
    },
  ] satisfies DailyVerse[],
};
