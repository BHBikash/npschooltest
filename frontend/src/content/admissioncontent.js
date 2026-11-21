// Text for the public Admission page, in both languages.

export const admissionContent = {
  bn: {
    intro: `ভর্তির জন্য আগ্রহী হলে নিচের ফর্মটি পূরণ করুন। আমাদের একজন প্রতিনিধি আপনার সাথে যোগাযোগ করবেন।`,
    fields: {
      applicantName: { label: `শিক্ষার্থীর নাম`, placeholder: `শিক্ষার্থীর পূর্ণ নাম` },
      gradeAppliedFor: { label: `যে শ্রেণিতে ভর্তি হতে চান`, placeholder: `— শ্রেণি নির্বাচন করুন —` },
      guardianName: { label: `অভিভাবকের নাম`, placeholder: `অভিভাবকের পূর্ণ নাম` },
      contact: { label: `যোগাযোগের মোবাইল নম্বর`, placeholder: `যেমন: ০১৭১২৩৪৫৬৭৮` },
      submittedBy: {
        label: `অন্য কেউ আবেদন করলে (ঐচ্ছিক)`,
        placeholder: `আবেদনকারীর নাম ও শিক্ষার্থীর সাথে সম্পর্ক, যেমন: করিম — চাচা`
      }
    },
    requiredNote: `* চিহ্নিত ঘরগুলো অবশ্যই পূরণ করতে হবে।`,
    submit: `আবেদন জমা দিন`,
    submitting: `জমা হচ্ছে...`,
    invalidContact: `সঠিক মোবাইল নম্বর দিন।`,
    error: `কিছু একটা সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।`,
    successTitle: `আবেদন জমা হয়েছে`,
    successText: `ধন্যবাদ। আমাদের একজন প্রতিনিধি শীঘ্রই আপনার সাথে যোগাযোগ করবেন।`,
    another: `আরেকটি আবেদন করুন`
  },

  en: {
    intro: `If you are interested in admission, please fill in the form below. One of our staff will contact you.`,
    fields: {
      applicantName: { label: `Student's name`, placeholder: `Student's full name` },
      gradeAppliedFor: { label: `Class applying for`, placeholder: `— Select a class —` },
      guardianName: { label: `Guardian's name`, placeholder: `Guardian's full name` },
      contact: { label: `Contact mobile number`, placeholder: `e.g. 01712345678` },
      submittedBy: {
        label: `If someone else is applying for the student (optional)`,
        placeholder: `Their name and relationship to the student, e.g. Karim — uncle`
      }
    },
    requiredNote: `Fields marked * are required.`,
    submit: `Submit Application`,
    submitting: `Submitting...`,
    invalidContact: `Please enter a valid mobile number.`,
    error: `Something went wrong. Please try again.`,
    successTitle: `Application submitted`,
    successText: `Thank you. One of our staff will contact you soon.`,
    another: `Submit another application`
  },

  // The value is what gets saved (and what admins read); the label is what the applicant sees.
  classes: [
    { value: `Play`, en: `Play`, bn: `প্লে` },
    { value: `Nursery`, en: `Nursery`, bn: `নার্সারি` },
    { value: `Pre-One`, en: `Pre-One`, bn: `প্রি-ওয়ান` },
    { value: `Class One`, en: `Class One`, bn: `প্রথম শ্রেণি` },
    { value: `Class Two`, en: `Class Two`, bn: `দ্বিতীয় শ্রেণি` },
    { value: `Class Three`, en: `Class Three`, bn: `তৃতীয় শ্রেণি` },
    { value: `Class Four`, en: `Class Four`, bn: `চতুর্থ শ্রেণি` },
    { value: `Class Five`, en: `Class Five`, bn: `পঞ্চম শ্রেণি` },
    { value: `Class Six`, en: `Class Six`, bn: `ষষ্ঠ শ্রেণি` },
    { value: `Class Seven`, en: `Class Seven`, bn: `সপ্তম শ্রেণি` },
    { value: `Class Eight`, en: `Class Eight`, bn: `অষ্টম শ্রেণি` },
    { value: `Class Nine`, en: `Class Nine`, bn: `নবম শ্রেণি` },
    { value: `Class Ten`, en: `Class Ten`, bn: `দশম শ্রেণি` }
  ]
};
