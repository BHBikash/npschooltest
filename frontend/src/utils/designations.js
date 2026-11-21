// Mirrors backend/config/constants.js DESIGNATIONS — keep both in sync if this list changes
export const DESIGNATIONS = [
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

// Sentinel value for the "type your own" option in the designation dropdown
export const OTHER_DESIGNATION = "__other__";

// Fixed sections for the public Administration page, in display order.
// "value" matches the Staff model's category enum exactly.
export const STAFF_CATEGORIES = [
  { value: "administration", en: "Administration", bn: "প্রশাসন" },
  { value: "class-head", en: "Class Heads", bn: "শ্রেণি প্রধানগণ" },
  { value: "teacher", en: "Teachers", bn: "শিক্ষকবৃন্দ" },
  { value: "staff", en: "Staff", bn: "কর্মচারীবৃন্দ" },
  { value: "driver", en: "Drivers", bn: "চালকবৃন্দ" }
];
