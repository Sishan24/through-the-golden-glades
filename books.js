// ─────────────────────────────────────────────────────────────
//  HER BOOKS. This is the only place you need to edit to add,
//  remove or change a book. Each book is one { ... } block.
//
//  cover:  optional image, e.g. "media/covers/lands-end.jpg"
//  link:   where "Get it on Amazon" goes (paste the exact book page)
//  group: which filter button it sits under
//  tone:   colour of the typographic cover: butter | moss | petal | lilac
// ─────────────────────────────────────────────────────────────
window.BOOKS = [
  {
    title: "Anahita’s Wanderlust",
    group: "Fiction",
    year: "2023",
    kind: "Novella",
    detail: "Namya Press · 125 pages",
    blurb:
      "Anahita has lived many lives. As Madhavi, in an earlier one, she finds answers about her past, then travels through the universe meeting the people tied to her story.",
    link: "https://www.amazon.in/s?k=9789355459688",
    tone: "lilac",
    cover: ""
  },
  {
    title: "And Woodlands Green",
    group: "Fiction",
    year: "2023",
    kind: "Fiction",
    detail: "Namya Press · 79 pages",
    blurb: "",
    link: "https://www.amazon.in/s?k=9789355452269",
    tone: "moss",
    cover: ""
  },
  {
    title: "All’s Right with the World",
    group: "Stories and poems",
    year: "2022",
    kind: "Play and stories",
    detail: "Paperback",
    blurb:
      "Two parts. A play about how social media shapes our feelings, then stories of the divine touching the lives of different characters.",
    link: "https://www.amazon.in/dp/9355450893",
    tone: "butter",
    cover: ""
  },
  {
    title: "Land’s End on the Earth",
    group: "Fiction",
    year: "2021",
    kind: "Novella",
    detail: "Namya Press · 117 pages",
    blurb:
      "A man’s whole journey on Earth, from his first breath to his last. It opens with a reflection that Waiting for Godot set off.",
    link: "https://www.amazon.in/dp/939101092X",
    tone: "petal",
    cover: ""
  },
  {
    title: "Of Kings and Queens and Saints and Rogues",
    group: "Essays and study",
    year: "2019",
    kind: "Essays",
    detail: "Notion Press · 102 pages",
    blurb: "",
    link: "https://www.amazon.in/s?k=9781647330781",
    tone: "butter",
    cover: ""
  },
  {
    title: "Inscriptions",
    group: "Stories and poems",
    year: "",
    kind: "Stories, memoir and poems",
    detail: "True Dreamster",
    blurb: "A mix of stories, autobiographical pieces and poems.",
    link: "https://www.amazon.in/s?k=Inscriptions+Jaya+Roy+Chowdhury",
    tone: "moss",
    cover: ""
  },
  {
    title: "Shakespeare’s The Tempest: A Companion",
    group: "Essays and study",
    year: "",
    kind: "Study guide",
    detail: "For students and teachers",
    blurb: "",
    link: "https://www.amazon.in/s?k=Shakespeare%27s+The+Tempest+a+companion+Jaya+Roy+Chowdhury",
    tone: "lilac",
    cover: ""
  }
];

// "What are you in the mood for?" Each button opens one book.
window.MOODS = [
  { label: "A whole life in one sitting", book: "Land’s End on the Earth" },
  { label: "Past lives and wandering", book: "Anahita’s Wanderlust" },
  { label: "Less screen, more world", book: "All’s Right with the World" },
  { label: "Essays to chew on", book: "Of Kings and Queens and Saints and Rogues" },
  { label: "Poems and little stories", book: "Inscriptions" },
  { label: "Something short and green", book: "And Woodlands Green" },
  { label: "Help with Shakespeare", book: "Shakespeare’s The Tempest: A Companion" }
];

// Paste Instagram post links here (the page address of each post) and they
// appear live on the site. Leave empty to show only the follow card.
// Example: "https://www.instagram.com/p/XXXXXXXXXXX/"
window.INSTAGRAM_POSTS = [];
