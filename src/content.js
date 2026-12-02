// All the words and photo captions on the public site live here, so Lucy can
// rewrite anything without touching the components.

export const event = {
  title: ['Bat', 'Mitzvah'],
  whose: "Lucy Appleby's",
  dateText: 'March 20, 2027',
  placeText: 'Park Slope, Brooklyn NY',
  // Midnight Eastern at the start of the day.
  startsAt: '2027-03-20T00:00:00-04:00',
}

export const copy = {
  // The personal address page (/i/<token>) and the shared one (/address).
  // What / shows while the Meet Lucy page is switched off in the admin.
  comingSoon: {
    heading: 'Coming soon!',
    body: 'Lucy is still getting this page ready.',
  },
  // The contact info page (/i/<token> and /address) and its email.
  contact: {
    checkHeading: 'Contact info up to date?',
    checkIntro: "Lucy Appleby's bat mitzvah is happening soon. Could you take a quick look below and let Lucy know if your info is still correct?",
    newHeading: "What's your contact info?",
    newIntro: "Lucy Appleby's bat mitzvah is happening soon. Could you let Lucy know your contact info so we can send you all the details?",
    stillHeading: 'Still correct?',
    stillBody: 'If everything still looks good, confirm below. If anything is outdated or incorrect, just click to update.',
    missingHeading: 'A few things are missing',
    missingBody: 'Could you add what we still need? It only takes a minute.',
    missingNote: 'We still need this',
    confirm: 'Confirm info',
    update: 'Update info',
    addMissing: 'Add missing info',
    addMine: 'Add my info',
    save: 'Save my info',
    saving: 'Saving',
    thanksHeading: 'Thanks {name}!',
    thanksBody: 'You just might be getting a card in the mail from Lucy.',
    unknownLink: "We don't recognize this link, but you can still send Lucy your info here.",
    labels: { address: 'Address', phone: 'Phone', email: 'Email', family: 'Family' },
    subjectCheck: 'Lucy wants to know if your contact info is still up to date?',
    subjectNew: 'Lucy wants to know your contact info',
    // The follow up email, for households that got the first one and have not answered.
    // A short personal note sent as plain text only. {name} is the main contact's first name.
    // Change "early next year" once it is 2027.
    followUp: {
      greeting: 'Hi {name},',
      greetingNoName: 'Hi there,',
      intro: "Lucy's bat mitzvah is coming up early next year and we're excited to send you all the details.",
      askInfo: 'Is this still your information?',
      askAddress: 'Is this still your address?',
      confirmLead: 'If it is, you can confirm here:',
      updateLead: 'If anything changed, reply to this email or update it here:',
      askNew: 'Could you reply to this email with {missing}, or fill out this form:',
      askMissing: 'Could you reply to this email with {missing} and any changes, or fill out this form:',
      yourAddress: 'your address',
      yourPhone: 'your phone number',
      yourBoth: 'your address and phone number',
      signoff: ['Thanks!', 'The Appleby family'],
      subjectCheck: 'Reminder: Is your contact info still up to date?',
      subjectNew: 'Reminder: Lucy still needs your contact info',
    },
  },

  // The save the date email, sent from the admin Email tab. Laid out like the top of Meet
  // Lucy: the lines below in different sizes between two strips of art, then a link to the site.
  saveTheDate: {
    subject: "Save the Date: Lucy's Bat Mitzvah",
    whose: "Lucy Appleby's",
    title: ['Bat', 'Mitzvah'],
    date: 'March 20, 2027',
    place: 'Park Slope, Brooklyn, NY',
    more: 'Want to see more?',
    link: 'LucyBatMitzvah.com',
  },

  shallows: {
    heading: "I'm Lucy",
    body: ["I'm becoming a bat mitzvah on March 20, 2027, and I want you there."],
  },
  reef: { heading: 'My friends and family' },
  journey: {
    heading: 'How I got here',
    hint: 'Hold right arrow to walk',
    hintTouch: 'Hold the arrow or swipe',
  },
  bottle: { heading: 'Message in a bottle' },
  // Hide and seek: Lucy peeks out from behind drawings. Nothing explains it on the page;
  // the counter and these words only show once she has been found.
  hideSeek: {
    lucyLabel: 'Lucy',
    counter: '{found} of {total} hiding spots',
    allHeading: 'You found all my hiding spots!',
    allBody: 'See you March 20!',
    close: 'Keep swimming',
  },
  finale: {
    heading: 'Invitation to follow.',
    body: 'Stay tuned!',
  },
  // The small hotel card at the bottom of Meet Lucy, under the finale. The name opens the hotel's
  // website, the address opens a map, and the phone number is a tap to call link.
  stay: {
    heading: 'Where to stay',
    name: 'Hotel Le Bleu',
    siteUrl: 'https://www.hotellebleu.com/',
    address: '370 4th Avenue, Brooklyn, NY 11215',
    mapUrl: 'https://maps.google.com/?q=Hotel+Le+Bleu,+370+4th+Avenue,+Brooklyn,+NY+11215',
    phone: '718-625-1500',
    code: 'LABM',
  },
}

// pos is the CSS object-position used when a photo is cropped to a square or circle.

// The big picture next to "I'm Lucy".
export const mainPhoto = { id: 'curly-smile', caption: 'Me', pos: '50% 40%' }

// "My friends and family" (the Reef section), in no particular order.
export const friends = [
  { id: 'halloween-night', caption: 'It was like that when we found it', pos: '50% 45%' },
  { id: 'jersey-day', caption: 'My first Pembroke friends', pos: '50% 25%' },
  { id: 'birthday-sleepover', caption: 'Birthday sleepover', pos: '45% 50%' },
  { id: 'camp-mud', caption: 'Mestival at Pembroke', pos: '50% 40%' },
  { id: 'sidewalk-trio', caption: "Don't ask", pos: '50% 35%' },
  { id: 'big-jump', caption: 'PS 107 Spring Fling', pos: '50% 50%' },
  { id: 'class-project', caption: 'Nailed it!', pos: '50% 30%' },
  { id: 'couch-four', caption: 'Me, Hazel and the cousins', pos: '50% 40%' },
  { id: 'art-class', caption: 'Me and Naomi', pos: '62% 30%' },
  { id: 'camp-dinner', caption: 'Out camping', pos: '55% 40%' },
  { id: 'ms51-dance', caption: 'Halloween Dance at MS 51', pos: '50% 30%' },
  { id: 'rink-hug', caption: '5th grade skating trip', pos: '50% 30%' },
  { id: 'shopping-trip', caption: 'Shopping with Aunt Shiri', pos: '50% 40%' },
  { id: 'sidewalk-chalk', caption: 'Park Slope block party', pos: '45% 45%' },
  { id: 'ice-cream-cone', caption: 'Yum', pos: '50% 10%' },
  { id: 'baby-bouncer', caption: 'Me and my BFF', pos: '45% 35%' },
  { id: 'boat-dad', caption: 'On a boat with dad', pos: '50% 40%' },
  { id: 'quads-stoop', caption: 'Halloween with the Quads', pos: '50% 55%' },
  { id: 'toddler-curls', caption: "I'm 2!", pos: '50% 40%' },
  { id: 'floor-pile', caption: 'Cousins', pos: '50% 50%' },
  { id: 'cheese-night', caption: 'I love cheese!', pos: '50% 15%' },
  { id: 'ice-cream-bench', caption: 'Ice cream with friends in PJs', pos: '40% 45%' },
  { id: 'wig-day', caption: 'Gnarly, dude!', pos: '50% 40%' },
  { id: 'twins-hug', caption: "We're totally twins", pos: '50% 15%' },
]

// Every photo on the site, for looking one up by id (the movie uses this).
// The ones after friends are only in the movie, so the save the date stays the same.
export const photos = [
  mainPhoto,
  ...friends,
  { id: 'orange-gates', caption: 'Kyoto, Japan', pos: '50% 38%' },
  { id: 'giant-boba', caption: 'Ordered the XL', pos: '22% 42%' },
  { id: 'pink-jacket', caption: 'Me', pos: '50% 30%' },
  { id: 'costume-crew', caption: 'Halloween with the Quads', pos: '50% 40%' },
  { id: 'block-party', caption: 'The end of an era', pos: '50% 40%' },
  { id: 'ball-pit', caption: 'Ball pit!', pos: '50% 30%' },
  { id: 'boogie-board', caption: 'Boogie boarding', pos: '82% 75%' },
]

export const photoSrc = (id) => `/photos/${id}.webp`
export const photoThumb = (id) => `/photos/${id}-sm.webp`
