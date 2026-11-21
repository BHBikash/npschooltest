// Text that only the homepage uses, in both languages.
// To change the facts strip (e.g. the student count), edit the `stats` list below.
// The welcome text, facilities and contact details are reused from schoolcontent.js.

export const homeContent = {
  bn: {
    hero: { apply: `ভর্তির আবেদন করুন`, notices: `নোটিশ দেখুন` },
    stats: [
      { value: `২০০৬`, label: `প্রতিষ্ঠিত` },
      { value: `প্লে – দশম`, label: `শ্রেণি` },
      { value: `১৫০০+`, label: `শিক্ষার্থী` }
    ],
    welcome: {
      heading: `স্বাগতম`,
      readMore: `বিস্তারিত পড়ুন`,
      directorExcerpt: `সাফল্যের দীর্ঘ পথপরিক্রমায় নিউ প্রতিশ্রুতি স্কুল কুড়িগ্রাম অঞ্চলের একটি আস্থার নাম। ২০০৬ সাল থেকে আমরা আধুনিক ও মানসম্মত শিক্ষার আলো ছড়িয়ে দিচ্ছি।`,
      directorReadMore: `সম্পূর্ণ বাণী পড়ুন`
    },
    notices: { heading: `সর্বশেষ নোটিশ`, viewAll: `সব নোটিশ দেখুন` },
    events: { heading: `আসন্ন ইভেন্ট`, viewAll: `সব ইভেন্ট দেখুন` },
    gallery: { heading: `গ্যালারি`, viewAll: `সব ছবি দেখুন` }
  },

  en: {
    hero: { apply: `Apply for Admission`, notices: `Read Notices` },
    stats: [
      { value: `2006`, label: `Established` },
      { value: `Play – Ten`, label: `Classes` },
      { value: `1500+`, label: `Students` }
    ],
    welcome: {
      heading: `Welcome`,
      readMore: `Read more`,
      directorExcerpt: `Throughout our long journey of success, New Protissruti School has become a trusted name in the Kurigram region. Since 2006, we have been spreading the light of modern and quality education.`,
      directorReadMore: `Read the full message`
    },
    notices: { heading: `Latest Notices`, viewAll: `View all notices` },
    events: { heading: `Upcoming Events`, viewAll: `View all events` },
    gallery: { heading: `Gallery`, viewAll: `View all photos` }
  }
};
