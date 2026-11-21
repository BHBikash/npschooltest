const DESIGNATIONS = [
  { en: "Founding Director", bn: "প্রতিষ্ঠাতা পরিচালক" },
  { en: "Headmaster", bn: "প্রধান শিক্ষক" },
  { en: "Assistant Headmaster", bn: "সহকারী প্রধান শিক্ষক" },
  { en: "Class Head", bn: "শ্রেণি প্রধান" },
  { en: "Senior Teacher", bn: "সিনিয়র শিক্ষক" },
  { en: "Assistant Teacher", bn: "সহকারী শিক্ষক" },
  { en: "Librarian", bn: "গ্রন্থাগারিক" },
  { en: "Accountant", bn: "হিসাবরক্ষক" },
  { en: "Office Staff", bn: "অফিস কর্মচারী" },
  { en: "Guard", bn: "প্রহরী" },
  { en: "Driver", bn: "চালক" }
];

const STAFF_CATEGORIES = [
  { value: "administration", en: "Administration", bn: "প্রশাসন" },
  { value: "class-head", en: "Class Heads", bn: "শ্রেণি প্রধানগণ" },
  { value: "teacher", en: "Teachers", bn: "শিক্ষকবৃন্দ" },
  { value: "staff", en: "Staff", bn: "কর্মচারীবৃন্দ" },
  { value: "driver", en: "Drivers", bn: "চালকবৃন্দ" }
];

const STAGES = [
  { value: "kindergarten", en: "Kindergarten", bn: "কিন্ডারগার্টেন" },
  { value: "primary", en: "Primary", bn: "প্রাথমিক" },
  { value: "high-school", en: "High School", bn: "মাধ্যমিক" }
];

const STAGE_CLASSES = {
  kindergarten: ["Play", "Nursery", "Pre-One"],
  primary: ["One", "Two", "Three", "Four", "Five"],
  "high-school": ["Six", "Seven", "Eight", "Nine", "Ten"]
};

const DAYS_OF_WEEK = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const NOTICE_CATEGORIES = ["general", "exam", "holiday", "event"];
const TOPPER_CATEGORIES = ["academic", "sports", "extracurricular"];
const ADMISSION_STATUS = ["pending", "reviewed"];
const USER_ROLES = ["student", "teacher", "staff", "admin", "superadmin"];
const LANGUAGES = ["en", "bn"];

module.exports = {
  DESIGNATIONS,
  STAFF_CATEGORIES,
  STAGES,
  STAGE_CLASSES,
  DAYS_OF_WEEK,
  NOTICE_CATEGORIES,
  TOPPER_CATEGORIES,
  ADMISSION_STATUS,
  USER_ROLES,
  LANGUAGES
};