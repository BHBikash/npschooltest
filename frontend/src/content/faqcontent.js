// Frequently asked questions, in both languages. Questions show on the FAQ page in the order written here.
//
// HOW TO ADD A QUESTION
//   1. Find the `items: [` list inside the `bn` section (Bengali).
//   2. Add a block like the one below, with a comma after its closing brace:
//        {
//          question: `Your question here`,
//          answer: `Your answer here`
//        },
//   3. Do the same inside the `en` section (English).
//   Type each question and answer between the backticks. To start a new paragraph inside an
//   answer, just press Enter (leave a blank line between paragraphs).
//   Don't type a backtick or the characters ${ inside the text.
//
// HOW TO ADD HEADINGS (optional)
//   To split the questions into topics such as "Admission" or "Fees", copy a whole
//   { title: ``, items: [ ... ] } block, paste it after the last one, and fill in `title`.
//   Leave `title` empty for a single list with no headings.
//
// If only one language is filled in, visitors using the other language see that one instead of a blank page.

export const faqContent = {
  bn: {
    groups: [
      {
        title: ``,
        items: [
          // { question: `প্রশ্ন এখানে লিখুন`, answer: `উত্তর এখানে লিখুন` },
          { question: `নিউ প্রতিশ্রুতি স্কুল কবে প্রতিষ্ঠিত হয়েছে এবং কোথায় অবস্থিত?`, answer: `স্কুলটি ২০০৬ সালে প্রতিষ্ঠিত হয়েছে এবং কুড়িগ্রাম জেলার নাগেশ্বরী উপজেলায় অবস্থিত।` },
          { question: `স্কুলের স্লোগান কী?`, answer: `"মেধা বিকাশই আমাদের অঙ্গিকার"। এই মূলমন্ত্রকে ধারণ করেই আমরা শিক্ষার্থীদের সুপ্ত প্রতিভার বিকাশে কাজ করি।` },
          { question: `ভর্তির জন্য কীভাবে যোগাযোগ করব?`, answer: `ভর্তি সংক্রান্ত তথ্য, সময়সূচি ও প্রয়োজনীয় কাগজপত্রের জন্য সরাসরি স্কুলের অফিসে আসতে পারেন অথবা ০১৭০৫৪৮৫৬০০ (অফিস ও হিসাব বিভাগ) নম্বরে ফোন করতে পারেন।` },
          { question: `স্কুলে কি যাতায়াতের জন্য পরিবহন সুবিধা আছে?`, answer: `, শিক্ষার্থীদের নিরাপদ যাতায়াতের জন্য স্কুলের পরিবহন ব্যবস্থা রয়েছে। রুট, সময়সূচি ও ভাড়া সম্পর্কে জানতে অফিসে যোগাযোগ করুন।` },
          { question: `স্কুলে কি ক্যান্টিন বা টিফিনের ব্যবস্থা আছে?`, answer: `- হ্যাঁ, ক্যাম্পাসের ভেতরেই ক্যাম্পাস শপ ও ক্যান্টিন রয়েছে, যেখানে টিফিন এবং পড়াশোনার প্রয়োজনীয় জিনিসপত্র পাওয়া যায়।` },
          { question: `ক্যাম্পাসে শিক্ষার্থীদের নিরাপত্তা কীভাবে নিশ্চিত করা হয়?`, answer: `পুরো ক্যাম্পাস সিসিটিভি (CCTV) ক্যামেরার আওতাধীন। পাশাপাশি শিক্ষকগণ শিক্ষার্থীদের প্রতি যত্নশীল থেকে স্কুলের শৃঙ্খলা ও নিরাপত্তা বজায় রাখেন।` },
          { question: `ক্লাসে কি আধুনিক ডিজিটাল পাঠদান হয়?`, answer: `হ্যাঁ, আমাদের মাল্টিমিডিয়া রুমে প্রজেক্টরের মাধ্যমে আধুনিক ও ডিজিটাল পদ্ধতিতে পাঠদান করা হয়, যা পড়াকে সহজ ও আনন্দদায়ক করে তোলে।` },
          { question: `পড়াশোনার বাইরে শিক্ষার্থীরা কী কী কার্যক্রমে অংশ নিতে পারে? `, answer: `শিক্ষার্থীরা খেলাধুলা, সাংস্কৃতিক কার্যক্রম, কবিতা আবৃত্তি, বিতর্ক এবং ইতিহাসভিত্তিক প্রতিযোগিতাসহ বিভিন্ন স্থানীয় ও জাতীয় পর্যায়ের আয়োজনে নিয়মিত অংশগ্রহণ করে।` },
          { question: `স্কুলের ইউনিফর্ম ও উপস্থিতি সংক্রান্ত নিয়ম কী?`, answer: `নিয়মিত ও সময়মতো ক্লাসে উপস্থিত থাকা এবং পরিষ্কার-পরিচ্ছন্ন ইউনিফর্ম পরিধান করা বাধ্যতামূলক। অসুস্থতা বা অন্য কারণে অনুপস্থিত থাকলে অভিভাবককে অবহিত করতে হয়।` },
          { question: `শিক্ষার্থীর অগ্রগতি সম্পর্কে অভিভাবকরা কীভাবে জানতে পারবেন? `, answer: `অভিভাবকরা স্কুলের অফিসে এসে বা শ্রেণিশিক্ষকের সঙ্গে দেখা করে সন্তানের পড়াশোনা ও আচরণ সম্পর্কে আলোচনা করতে পারেন। অভিভাবক ও শিক্ষকদের যৌথ প্রচেষ্টাই শিক্ষার্থীর সাফল্যের মূল ভিত্তি।`},
          { question: `কারও কোনো অভিযোগ বা পরামর্শ থাকলে কী করবেন ?`, answer: `আপনি সরাসরি প্রধান শিক্ষক বা প্রতিষ্ঠাতা পরিচালকের সঙ্গে দেখা করতে পারেন, অথবা ০১৭১৬৩৬০৬৭৪ নম্বরে ফোন করতে পারেন।` },
          { question: `স্কুলের সঙ্গে ইমেইলে যোগাযোগ করা যাবে কি? `, answer: `হ্যাঁ, যেকোনো জিজ্ঞাসার জন্য npkgsnageshwari@gmail.com ঠিকানায় ইমেইল করতে পারেন।` },

        ]

      }
    ]
  },

  en: {
    groups: [
      {
        title: ``,
        items: [
          // { question: `Write the question here`, answer: `Write the answer here` },
          { question: `When was New Protishruti School established, and where is it located?`, answer: `The school was established in 2006 and is located in Nageshwari Upazila, Kurigram District.` },
          { question: `What is the school's motto ?`, answer: `"Nurturing talent is our promise." This guiding principle drives our work in developing each student's hidden potential.` },
          { question: `How can I get in touch about admission ?`, answer: `For admission information, schedules, and required documents, you can visit the school office or call 01705485600 (Office & Accounts).` },
          { question: `Does the school provide transport?`, answer: `Yes, the school has a transport service for students' safe travel. Please contact the office for routes, schedules, and fees?` },
          { question: `Is there a canteen or tiffin facility?`, answer: `Yes, there is a campus shop and canteen inside the campus where tiffin and essential school supplies are available.` },
          { question: `How is student safety ensured on campus?`, answer: `The entire campus is covered by CCTV cameras. In addition, our teachers care closely for students and help maintain discipline and safety.` },
          { question: `Does the school offer modern, digital teaching `, answer: `Yes, our multimedia room uses a projector for modern, digital lessons that make learning easier and more enjoyable.` },
          { qustion: `What activities can students take part in besides academics `, answer: `Students regularly take part in sports, cultural activities, recitation, debate, and history-based competitions at both local and national levels.`},
          { question: `What are the uniform and attendance rules `, answer: `Attending class regularly and on time, and wearing a clean uniform, is mandatory. If a student is absent due to illness or another reason, parents must inform the school.` },
          { question: `How can parents track their child's progress?`, answer: `Parents can visit the school office or meet the class teacher to discuss their child's studies and behavior. The joint effort of parents and teachers is the foundation of a student's success.` },
          { question: `What should I do if I have a complaint or suggestion?`, answer: `You can meet the Head Teacher or the Founding Director in person, or call 01716360674.` },
          { question:`Can I contact the school by email?`, answer: `Yes, you can email any question to npkgsnageshwari@gmail.com.`},
        ]
      }
    ]
  }
};
