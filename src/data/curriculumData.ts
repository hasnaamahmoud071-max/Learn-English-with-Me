import {
  CEFRLevel,
  LevelInfo,
  GrammarLesson,
  VocabularyWord,
  SpeakingScenario,
  PronunciationChallenge,
  WritingPrompt,
  LevelTestQuestion
} from "../types";

export const CEFR_LEVELS_INFO: Record<CEFRLevel, LevelInfo> = {
  A1: {
    level: "A1",
    name: "Beginner",
    badgeColor: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    description: "Can understand and use familiar everyday expressions and very basic phrases.",
    targetSkills: ["Simple present tense", "Basic personal introductions", "Numbers, time, dates", "Simple questions"]
  },
  A2: {
    level: "A2",
    name: "Elementary",
    badgeColor: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
    description: "Can communicate in simple and routine tasks requiring direct exchange of information.",
    targetSkills: ["Past simple & routines", "Comparatives & superlatives", "Directions & shopping", "Short personal letters"]
  },
  B1: {
    level: "B1",
    name: "Intermediate",
    badgeColor: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
    description: "Can understand the main points of clear standard input on familiar matters.",
    targetSkills: ["Present perfect vs Past simple", "Conditionals (0, 1, 2)", "Expressing opinions & reasons", "Connected text on topics"]
  },
  B2: {
    level: "B2",
    name: "Upper Intermediate",
    badgeColor: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
    description: "Can understand the main ideas of complex text and interact with a degree of fluency.",
    targetSkills: ["Passive voice & causatives", "Third & mixed conditionals", "Phrasal verbs & idioms", "Essay structure & debates"]
  },
  C1: {
    level: "C1",
    name: "Advanced",
    badgeColor: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
    description: "Can understand a wide range of demanding, longer texts, and express ideas fluently and spontaneously.",
    targetSkills: ["Inversion & cleft sentences", "Subjunctive mood & nuance", "Advanced collocations & rhetoric", "Academic & professional writing"]
  }
};

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  // --- A1 ---
  {
    id: "g-a1-1",
    level: "A1",
    title: "Present Simple: Habits & Facts",
    category: "tenses",
    summary: "Use the Present Simple for things you do regularly, general facts, and permanent situations.",
    formula: "Subject + Base Verb (+ s/es for he/she/it)",
    rules: [
      {
        rule: "Add -s or -es when the subject is He, She, or It.",
        example: "She drinks coffee every morning. / He watches TV.",
        tips: "Use 'do' with I/you/we/they and 'does' with he/she/it for questions & negatives."
      },
      {
        rule: "Use 'do not (don't)' or 'does not (doesn't)' for negative sentences.",
        example: "They do not live in London. / He doesn't like milk."
      }
    ],
    commonMistakes: [
      {
        incorrect: "He play football every Friday.",
        correct: "He plays football every Friday.",
        why: "Subject 'He' is 3rd person singular, so the verb needs '-s'."
      },
      {
        incorrect: "She doesn't likes tea.",
        correct: "She doesn't like tea.",
        why: "After 'doesn't', the main verb must be in base form without 's'."
      }
    ],
    exercises: [
      {
        id: "ex-a1-1",
        type: "multiple_choice",
        question: "My brother ________ English at a language academy every weekend.",
        options: ["studies", "study", "studying", "is study"],
        correctAnswer: "studies",
        explanationEnglish: "'My brother' equals 'he', so the verb 'study' becomes 'studies' in present simple."
      },
      {
        id: "ex-a1-2",
        type: "fill_in_blank",
        question: "They ________ (not / eat) meat because they are vegetarians.",
        correctAnswer: "do not eat",
        explanationEnglish: "For 'they', the negative helper is 'do not' (don't) + base verb."
      }
    ]
  },
  {
    id: "g-a1-2",
    level: "A1",
    title: "Present Continuous: Actions Happening Now",
    category: "tenses",
    summary: "Use the Present Continuous for actions happening at the moment of speaking or temporary situations.",
    formula: "Subject + am/is/are + Verb-ing",
    rules: [
      {
        rule: "I + am, He/She/It + is, You/We/They + are + verb-ing.",
        example: "I am studying right now. / Look, it is raining!"
      }
    ],
    commonMistakes: [
      {
        incorrect: "I listening to the teacher.",
        correct: "I am listening to the teacher.",
        why: "Don't forget the verb to be ('am') before the -ing verb."
      }
    ],
    exercises: [
      {
        id: "ex-a1-3",
        type: "multiple_choice",
        question: "Listen! The baby ________ in the bedroom.",
        options: ["is crying", "cries", "crying", "cry"],
        correctAnswer: "is crying",
        explanationEnglish: "'Listen!' signals an action happening right now, so use present continuous (is crying)."
      }
    ]
  },

  // --- A2 ---
  {
    id: "g-a2-1",
    level: "A2",
    title: "Past Simple: Completed Actions in the Past",
    category: "tenses",
    summary: "Talk about actions that started and finished at a specific time in the past.",
    formula: "Regular: Verb + ed | Irregular: 2nd column (e.g., go -> went)",
    rules: [
      {
        rule: "Regular verbs take -ed (worked, watched). Irregular verbs change form (went, bought, saw).",
        example: "Yesterday, I went to the market and bought fresh fruit."
      },
      {
        rule: "For questions and negatives, use 'did / didn't' + base verb.",
        example: "Did you see Ahmed? I didn't see him."
      }
    ],
    commonMistakes: [
      {
        incorrect: "I didn't went to school yesterday.",
        correct: "I didn't go to school yesterday.",
        why: "After 'didn't', always use the base form 'go', not the past 'went'."
      }
    ],
    exercises: [
      {
        id: "ex-a2-1",
        type: "multiple_choice",
        question: "Where ________ you ________ last summer vacation?",
        options: ["did / travel", "did / travelled", "do / travel", "were / travelled"],
        correctAnswer: "did / travel",
        explanationEnglish: "Past simple question structure: Did + subject + base verb."
      }
    ]
  },
  {
    id: "g-a2-2",
    level: "A2",
    title: "Comparatives & Superlatives",
    category: "sentence_structure",
    summary: "Compare two things with comparatives (-er / more) or compare one thing against all with superlatives (-est / the most).",
    formula: "Short adj: adj+er than / the adj+est | Long adj: more adj than / the most adj",
    rules: [
      {
        rule: "Short adjectives (1-2 syllables): tall -> taller than, the tallest.",
        example: "Mount Everest is higher than K2. It is the highest mountain in the world."
      },
      {
        rule: "Irregular adjectives: good -> better -> the best | bad -> worse -> the worst.",
        example: "This book is better than the movie."
      }
    ],
    commonMistakes: [
      {
        incorrect: "She is more taller than her sister.",
        correct: "She is taller than her sister.",
        why: "'Tall' is a short adjective; do not combine 'more' with '-er'."
      }
    ],
    exercises: [
      {
        id: "ex-a2-2",
        type: "multiple_choice",
        question: "Learning a new language is ________ than most people think.",
        options: ["more interesting", "most interesting", "interesing-er", "as interesting"],
        correctAnswer: "more interesting",
        explanationEnglish: "'Interesting' has 3 syllables, so use 'more interesting than'."
      }
    ]
  },

  // --- B1 ---
  {
    id: "g-b1-1",
    level: "B1",
    title: "Present Perfect vs Past Simple",
    category: "tenses",
    summary: "Use Present Perfect (have/has + V3) for experiences, unfinished time, or past actions with current results.",
    formula: "Subject + have/has + Past Participle (V3)",
    rules: [
      {
        rule: "Use 'since' with a starting point in time (since 2018, since Monday). Use 'for' with a duration (for 5 years, for two hours).",
        example: "I have lived here since 2020. / We have studied for three hours."
      },
      {
        rule: "Use Past Simple when you state a specific past time (yesterday, in 2015, ago).",
        example: "I have visited Cairo three times. (Life experience) vs I visited Cairo in 2019. (Specific time)"
      }
    ],
    commonMistakes: [
      {
        incorrect: "I have seen him yesterday.",
        correct: "I saw him yesterday.",
        why: "'Yesterday' specifies past time, so use Past Simple 'saw', not Present Perfect."
      },
      {
        incorrect: "I live here since five years.",
        correct: "I have lived here for five years.",
        why: "For duration continuing to now, use Present Perfect + 'for'."
      }
    ],
    exercises: [
      {
        id: "ex-b1-1",
        type: "multiple_choice",
        question: "Sarah is not hungry because she ________ lunch already.",
        options: ["has had", "had", "have had", "was having"],
        correctAnswer: "has had",
        explanationEnglish: "Action in the past with a direct result in the present (not hungry now) + 'already' requires Present Perfect with 'has'."
      }
    ]
  },
  {
    id: "g-b1-2",
    level: "B1",
    title: "First & Second Conditionals",
    category: "sentence_structure",
    summary: "First Conditional is for real future possibilities; Second Conditional is for hypothetical or imaginary situations.",
    formula: "1st: If + Present Simple, will + base | 2nd: If + Past Simple, would + base",
    rules: [
      {
        rule: "First Conditional: Real consequence in the future.",
        example: "If it rains tomorrow, we will stay at home."
      },
      {
        rule: "Second Conditional: Hypothetical / imaginary situation now.",
        example: "If I had more free time, I would travel around the world."
      }
    ],
    commonMistakes: [
      {
        incorrect: "If I will win the prize, I will celebrate.",
        correct: "If I win the prize, I will celebrate.",
        why: "Do not use 'will' in the If-clause of a first conditional."
      }
    ],
    exercises: [
      {
        id: "ex-b1-2",
        type: "multiple_choice",
        question: "If she ________ fluent in English, she would apply for the international scholarship.",
        options: ["were", "is", "will be", "would be"],
        correctAnswer: "were",
        explanationEnglish: "Second conditional requires past subjunctive 'were' (or was) in the if-clause."
      }
    ]
  },

  // --- B2 ---
  {
    id: "g-b2-1",
    level: "B2",
    title: "Passive Voice in All Tenses",
    category: "sentence_structure",
    summary: "Use the passive voice when the action or receiver is more important than who performed it.",
    formula: "Subject + Be (in appropriate tense) + Past Participle (V3)",
    rules: [
      {
        rule: "Match the 'be' form to the tense: Present Simple (is/are made), Past Simple (was/were made), Present Perfect (has/have been made).",
        example: "The research paper was published last week. / Millions of emails are sent every minute."
      }
    ],
    commonMistakes: [
      {
        incorrect: "The bridge built in 1995.",
        correct: "The bridge was built in 1995.",
        why: "Passive requires a form of 'be' before the past participle."
      }
    ],
    exercises: [
      {
        id: "ex-b2-1",
        type: "multiple_choice",
        question: "A new metro station ________ in our neighborhood since last October.",
        options: ["has been constructed", "is constructing", "was construct", "has constructed"],
        correctAnswer: "has been constructed",
        explanationEnglish: "Passive voice in present perfect: has + been + past participle (constructed)."
      }
    ]
  },
  {
    id: "g-b2-2",
    level: "B2",
    title: "Third & Mixed Conditionals",
    category: "sentence_structure",
    summary: "Express regret or alternate realities about past events that cannot be changed.",
    formula: "If + Past Perfect (had + V3), would have + Past Participle (V3)",
    rules: [
      {
        rule: "Third conditional imagines a different past with a different past outcome.",
        example: "If I had known about the meeting, I would have attended."
      }
    ],
    commonMistakes: [
      {
        incorrect: "If I would have known, I would have told you.",
        correct: "If I had known, I would have told you.",
        why: "Never put 'would have' inside the 'if' clause."
      }
    ],
    exercises: [
      {
        id: "ex-b2-2",
        type: "multiple_choice",
        question: "If we ________ the GPS earlier, we wouldn't have gotten lost in the city center.",
        options: ["had checked", "checked", "would check", "have checked"],
        correctAnswer: "had checked",
        explanationEnglish: "Third conditional if-clause requires past perfect: had + checked."
      }
    ]
  },

  // --- C1 ---
  {
    id: "g-c1-1",
    level: "C1",
    title: "Inversion with Negative Adverbials",
    category: "advanced",
    summary: "Add emphasis and sophisticated literary style by inverting the auxiliary verb and subject after negative or restrictive adverbs.",
    formula: "Negative Adverbial (Rarely / Seldom / Not only / Never) + Auxiliary Verb + Subject + Main Verb",
    rules: [
      {
        rule: "When a sentence starts with 'Hardly, Scarcely, Seldom, Rarely, Under no circumstances, Not only', invert the subject and auxiliary.",
        example: "Seldom have I witnessed such dedication. / Not only did she win the debate, but she also inspired the audience."
      }
    ],
    commonMistakes: [
      {
        incorrect: "Rarely I have seen such breathtaking scenery.",
        correct: "Rarely have I seen such breathtaking scenery.",
        why: "Inversion requires the auxiliary 'have' to precede the subject 'I'."
      }
    ],
    exercises: [
      {
        id: "ex-c1-1",
        type: "multiple_choice",
        question: "Little ________ that the decision would alter the company's trajectory forever.",
        options: ["did the CEO suspect", "the CEO suspected", "had suspected the CEO", "the CEO did suspect"],
        correctAnswer: "did the CEO suspect",
        explanationEnglish: "Starting with restrictive adverb 'Little' triggers inversion: auxiliary 'did' + subject 'the CEO' + base verb 'suspect'."
      }
    ]
  },
  {
    id: "g-c1-2",
    level: "C1",
    title: "Cleft Sentences for Focus & Emphasis",
    category: "advanced",
    summary: "Restructure a sentence using 'It is/was...' or 'What...' to spotlight a particular piece of information.",
    formula: "It + is/was + [Emphasized element] + that/who... | What + [Clause] + is/was...",
    rules: [
      {
        rule: "Use 'It was [X] that/who...' to emphasize the specific subject, object, or adverbial phrase.",
        example: "It was his unwavering perseverance that secured the funding."
      }
    ],
    commonMistakes: [
      {
        incorrect: "What I need it is a cup of coffee.",
        correct: "What I need is a cup of coffee.",
        why: "Do not add redundant pronouns like 'it' after the pseudo-cleft clause."
      }
    ],
    exercises: [
      {
        id: "ex-c1-2",
        type: "multiple_choice",
        question: "________ impressed the selection committee was her innovative research proposal.",
        options: ["What", "Which", "That", "It"],
        correctAnswer: "What",
        explanationEnglish: "Wh-cleft sentence structure: 'What + clause + verb' acts as the focused subject."
      }
    ]
  }
];

export const VOCABULARY_DATA: VocabularyWord[] = [
  // ================= A1 LEVEL =================
  {
    id: "v-a1-1",
    word: "Appointment",
    phonetic: "/əˈpɔɪnt.mənt/",
    partOfSpeech: "noun",
    level: "A1",
    category: "Daily Life",
    definitionEnglish: "A formal arrangement to meet someone at a specific time and location.",
    exampleSentence: "I have a dentist appointment tomorrow morning at 10:00 AM.",
    exampleSentences: [
      "I have a dentist appointment tomorrow morning at 10:00 AM.",
      "Please call the clinic if you need to reschedule your appointment.",
      "She wrote the appointment in her pocket planner."
    ],
    collocations: ["make an appointment", "doctor's appointment", "cancel an appointment", "schedule an appointment"],
    synonyms: ["meeting", "booking", "consultation"],
    antonyms: ["cancellation"],
    memoryTip: "Think of 'appoint' — to choose a fixed date and time.",
    dialogue: [
      { speaker: "Receptionist", text: "Good morning! Can I help you book a consultation?" },
      { speaker: "Sarah", text: "Yes, please. I would like to make an appointment with Dr. Adams on Tuesday." }
    ],
    practiceQuestion: {
      prompt: "Describe an appointment you have this week using 'make an appointment' or 'have an appointment'.",
      hint: "Start with: 'I have an appointment with... on...'",
      sampleAnswer: "I have an appointment with my academic tutor on Thursday at 2:00 PM."
    },
    multipleChoiceQuestion: {
      question: "Which verb is most commonly used when arranging a meeting with a doctor?",
      options: ["Make an appointment", "Do an appointment", "Play an appointment", "Give an appointment"],
      correctIndex: 0,
      explanation: "In English, we say 'make an appointment' or 'schedule an appointment'."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "I need to call the office because I have to cancel my ________ for Friday.",
      options: ["appointment", "passport", "colleague", "luggage"],
      correctAnswer: "appointment",
      explanation: "'Appointment' fits the context of rescheduling or cancelling a scheduled meeting."
    }
  },
  {
    id: "v-a1-2",
    word: "Colleague",
    phonetic: "/ˈkɒl.iːɡ/",
    partOfSpeech: "noun",
    level: "A1",
    category: "Work",
    definitionEnglish: "A person you work with in a job, company, or profession.",
    exampleSentence: "My colleagues and I always eat lunch together in the cafeteria.",
    exampleSentences: [
      "My colleagues and I always eat lunch together in the cafeteria.",
      "She introduced her new colleague to the team members.",
      "A helpful colleague showed me how to use the office printer."
    ],
    collocations: ["work colleague", "trusted colleague", "senior colleague", "colleagues at work"],
    synonyms: ["coworker", "teammate", "associate"],
    antonyms: ["competitor", "rival"],
    memoryTip: "Sounds like 'co-league' — people in the same team or workplace.",
    dialogue: [
      { speaker: "Manager", text: "Who will present the project slides today?" },
      { speaker: "David", text: "My colleague Lisa and I prepared the summary together." }
    ],
    practiceQuestion: {
      prompt: "Write a sentence introducing someone you work with using 'colleague'.",
      hint: "Use 'This is my colleague...' or 'I work with my colleagues...'",
      sampleAnswer: "This is my colleague Marco; we manage customer service together."
    },
    multipleChoiceQuestion: {
      question: "What does the word 'colleague' mean?",
      options: ["A person you work with", "A person who lives next door", "A close family relative", "A school teacher"],
      correctIndex: 0,
      explanation: "A colleague is a coworker or associate at work."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Emma asked her ________ for help with the weekly sales report.",
      options: ["colleague", "luggage", "subway", "semester"],
      correctAnswer: "colleague",
      explanation: "A coworker or team member in a workplace is called a 'colleague'."
    }
  },
  {
    id: "v-a1-3",
    word: "Luggage",
    phonetic: "/ˈlʌɡ.ɪdʒ/",
    partOfSpeech: "noun (uncountable)",
    level: "A1",
    category: "Travel",
    definitionEnglish: "The bags, suitcases, and backpacks you carry when traveling.",
    exampleSentence: "Passengers must weigh their luggage before boarding the plane.",
    exampleSentences: [
      "Passengers must weigh their luggage before boarding the plane.",
      "He packed all his summer clothes into a single piece of luggage.",
      "Where is the lost luggage counter at the airport?"
    ],
    collocations: ["carry-on luggage", "check-in luggage", "lost luggage", "pack luggage"],
    synonyms: ["baggage", "suitcases", "bags"],
    antonyms: [],
    memoryTip: "'Lug' means to carry something heavy. Luggage = things you lug around on trips.",
    dialogue: [
      { speaker: "Flight Agent", text: "How many pieces of luggage do you want to check in today?" },
      { speaker: "Traveler", text: "Just one large suitcase, and I have one carry-on backpack." }
    ],
    practiceQuestion: {
      prompt: "What do you usually pack in your luggage for a weekend trip?",
      hint: "Use: 'In my luggage, I always pack...'",
      sampleAnswer: "In my luggage, I always pack comfortable clothes, a phone charger, and a book."
    },
    multipleChoiceQuestion: {
      question: "Which of the following is an uncountable noun?",
      options: ["Luggage", "Suitcase", "Bag", "Ticket"],
      correctIndex: 0,
      explanation: "'Luggage' is uncountable in English; we say 'a piece of luggage' or 'my luggage'."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Please place your hand ________ in the overhead compartment above your seat.",
      options: ["luggage", "appointment", "colleague", "grammar"],
      correctAnswer: "luggage",
      explanation: "Bags stored in aircraft overhead bins are referred to as hand luggage or carry-on."
    }
  },
  {
    id: "v-a1-4",
    word: "Homework",
    phonetic: "/ˈhəʊm.wɜːk/",
    partOfSpeech: "noun (uncountable)",
    level: "A1",
    category: "Education",
    definitionEnglish: "School work or study tasks given to students to do at home.",
    exampleSentence: "I must finish my English homework before dinner tonight.",
    exampleSentences: [
      "I must finish my English homework before dinner tonight.",
      "The teacher checked our grammar homework at the start of class.",
      "How much homework did we receive for mathematics?"
    ],
    collocations: ["do homework", "finish homework", "assign homework", "check homework"],
    synonyms: ["assignment", "schoolwork", "study tasks"],
    antonyms: [],
    memoryTip: "Remember: 'Do homework', never 'Make homework'.",
    dialogue: [
      { speaker: "Teacher", text: "Did everyone complete the vocabulary exercises?" },
      { speaker: "Student", text: "Yes, I did all the homework exercises yesterday evening." }
    ],
    practiceQuestion: {
      prompt: "What is your daily study routine for completing English homework?",
      hint: "Use 'I do my homework every...'",
      sampleAnswer: "I do my English homework every evening after reviewing vocabulary cards."
    },
    multipleChoiceQuestion: {
      question: "Which collocation is grammatically correct?",
      options: ["Do homework", "Make homework", "Create homework", "Build homework"],
      correctIndex: 0,
      explanation: "In English, we always say 'do homework'."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "The students spent two hours completing their science ________.",
      options: ["homework", "subway", "receipt", "passport"],
      correctAnswer: "homework",
      explanation: "Tasks completed by students for school are called 'homework'."
    }
  },
  {
    id: "v-a1-5",
    word: "Customer",
    phonetic: "/ˈkʌs.tə.mər/",
    partOfSpeech: "noun",
    level: "A1",
    category: "Business",
    definitionEnglish: "A person or organization that buys goods or services from a store or business.",
    exampleSentence: "The shop assistant welcomed every customer with a friendly smile.",
    exampleSentences: [
      "The shop assistant welcomed every customer with a friendly smile.",
      "Satisfied customers often return to the store and leave positive reviews.",
      "Our customer service team is available 24 hours a day."
    ],
    collocations: ["customer service", "regular customer", "satisfy customers", "potential customer"],
    synonyms: ["buyer", "client", "shopper", "patron"],
    antonyms: ["seller", "vendor"],
    memoryTip: "Think of 'custom' — regular habits of buying at a store.",
    dialogue: [
      { speaker: "Cashier", text: "Good afternoon! How can I assist you today?" },
      { speaker: "Customer", text: "I would like to return this shirt and get a larger size, please." }
    ],
    practiceQuestion: {
      prompt: "Why is good customer service important for any business?",
      hint: "Use 'Good customer service makes customers feel...'",
      sampleAnswer: "Good customer service makes customers feel valued and happy to return."
    },
    multipleChoiceQuestion: {
      question: "Who is a 'customer'?",
      options: ["A person who buys products or services", "A person who delivers mail", "A company manager only", "A person who designs buildings"],
      correctIndex: 0,
      explanation: "A customer is someone who purchases goods or services."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "The store offers a special 10% discount for every new ________.",
      options: ["customer", "luggage", "homework", "grammar"],
      correctAnswer: "customer",
      explanation: "Discounts are offered to shoppers and buyers (customers)."
    }
  },
  {
    id: "v-a1-6",
    word: "Message",
    phonetic: "/ˈmes.ɪdʒ/",
    partOfSpeech: "noun / verb",
    level: "A1",
    category: "Communication",
    definitionEnglish: "A short piece of information sent from one person to another.",
    exampleSentence: "I sent a text message to let them know I had arrived safely.",
    exampleSentences: [
      "I sent a text message to let them know I had arrived safely.",
      "Can I leave a voice message for Mr. Wilson?",
      "She checked her phone and saw three new messages."
    ],
    collocations: ["send a message", "leave a message", "text message", "voice message"],
    synonyms: ["note", "text", "communication", "dispatch"],
    antonyms: [],
    memoryTip: "Messenger = the person or app that carries your message.",
    dialogue: [
      { speaker: "Assistant", text: "Mr. Brown is in a meeting right now. Can I take a message?" },
      { speaker: "Caller", text: "Yes, please tell him that Alex called regarding the invoice." }
    ],
    practiceQuestion: {
      prompt: "Write a short text message to a friend telling them you will be 10 minutes late.",
      hint: "Use 'Sorry, I am running 10 minutes late because...'",
      sampleAnswer: "Hey! Sorry, traffic is heavy so I will be about 10 minutes late."
    },
    multipleChoiceQuestion: {
      question: "What do you 'leave' when someone cannot answer the telephone?",
      options: ["A message", "A receipt", "A suitcase", "A grammar"],
      correctIndex: 0,
      explanation: "We 'leave a message' on voicemail or with a receptionist."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "I will send you a text ________ with the address of the restaurant.",
      options: ["message", "luggage", "appointment", "semester"],
      correctAnswer: "message",
      explanation: "A written note sent by phone is a text 'message'."
    }
  },
  {
    id: "v-a1-7",
    word: "Excuse me",
    phonetic: "/ɪkˈskjuːz ˌmiː/",
    partOfSpeech: "phrase",
    level: "A1",
    category: "Common Phrases",
    definitionEnglish: "Polite phrase used to get someone's attention or apologize politely.",
    exampleSentence: "Excuse me, could you tell me how to get to the train station?",
    exampleSentences: [
      "Excuse me, could you tell me how to get to the train station?",
      "Excuse me, is anyone sitting on this chair?",
      "Excuse me for interrupting, but your taxi is waiting outside."
    ],
    collocations: ["excuse me sir/ma'am", "excuse me for a moment", "excuse me, do you know"],
    synonyms: ["pardon me", "sorry to bother you"],
    antonyms: [],
    memoryTip: "Use 'Excuse me' BEFORE you ask for help or pass someone; use 'Sorry' AFTER a mistake.",
    dialogue: [
      { speaker: "Tourist", text: "Excuse me, where is the nearest pharmacy?" },
      { speaker: "Local", text: "Walk two blocks straight ahead, and it's on your right." }
    ],
    practiceQuestion: {
      prompt: "How would you politely ask a stranger for the time on the street?",
      hint: "Start with 'Excuse me...'",
      sampleAnswer: "Excuse me, do you happen to have the time, please?"
    },
    multipleChoiceQuestion: {
      question: "When do you say 'Excuse me'?",
      options: ["To politely get someone's attention", "When saying goodbye at night", "When congratulating someone", "When agreeing to a contract"],
      correctIndex: 0,
      explanation: "'Excuse me' is standard polite English to initiate a conversation or get attention."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "________, is this seat taken or may I sit here?",
      options: ["Excuse me", "Good night", "You're welcome", "Congratulations"],
      correctAnswer: "Excuse me",
      explanation: "'Excuse me' is used to politely address someone you do not know."
    }
  },
  {
    id: "v-a1-8",
    word: "Computer",
    phonetic: "/kəmˈpjuː.tər/",
    partOfSpeech: "noun",
    level: "A1",
    category: "Technology",
    definitionEnglish: "An electronic machine used for storing data, browsing the internet, and working.",
    exampleSentence: "I turn on my computer every morning to check my emails.",
    exampleSentences: [
      "I turn on my computer every morning to check my emails.",
      "Students use computers to research their school projects.",
      "He bought a powerful laptop computer for video editing."
    ],
    collocations: ["personal computer", "laptop computer", "computer screen", "turn on the computer"],
    synonyms: ["PC", "laptop", "device", "workstation"],
    antonyms: [],
    memoryTip: "Compute means to calculate. A computer calculates millions of tasks instantly.",
    dialogue: [
      { speaker: "IT Support", text: "Did you try restarting your computer?" },
      { speaker: "User", text: "Yes, and the screen is working normally now!" }
    ],
    practiceQuestion: {
      prompt: "What software or tools do you use on your computer for learning English?",
      hint: "Use 'On my computer, I use...'",
      sampleAnswer: "On my computer, I use interactive vocabulary builders and dictionary websites."
    },
    multipleChoiceQuestion: {
      question: "Which device is used for processing digital data and browsing websites?",
      options: ["Computer", "Suitcase", "Receipt", "Ticket"],
      correctIndex: 0,
      explanation: "A computer is an electronic machine for computing and internet access."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "She opened her laptop ________ to join the online video meeting.",
      options: ["computer", "colleague", "homework", "luggage"],
      correctAnswer: "computer",
      explanation: "A laptop is a portable type of 'computer'."
    }
  },

  // ================= A2 LEVEL (cont.) =================
  {
    id: "v-a2-5",
    word: "Discount",
    phonetic: "/ˈdɪs.kaʊnt/",
    partOfSpeech: "noun / verb",
    level: "A2",
    category: "Business",
    definitionEnglish: "A deduction from the usual cost of something.",
    exampleSentence: "Students receive a 15% discount on all books in the campus store.",
    exampleSentences: [
      "Students receive a 15% discount on all books in the campus store.",
      "Is there any discount if we pay with cash upfront?",
      "The airline is offering huge discounts for winter holiday flights."
    ],
    collocations: ["student discount", "special discount", "offer a discount", "ask for a discount"],
    synonyms: ["reduction", "markdown", "rebate", "saving"],
    antonyms: ["surcharge", "markup", "price increase"],
    memoryTip: "'Dis-' (away) + 'count' (counted amount). Discount = amount subtracted from price.",
    dialogue: [
      { speaker: "Shopper", text: "Do you have a discount for university students?" },
      { speaker: "Sales Clerk", text: "Yes, just show your student ID card at checkout to save 10%!" }
    ],
    practiceQuestion: {
      prompt: "How do you ask a shopkeeper if there is a discount on an item?",
      hint: "Use 'Excuse me, is there a discount on...?'",
      sampleAnswer: "Excuse me, is there any special discount on these headphones today?"
    },
    multipleChoiceQuestion: {
      question: "What is a 'discount'?",
      options: ["A reduced price on a product", "A fine you have to pay", "A type of tax", "A receipt for payment"],
      correctIndex: 0,
      explanation: "A discount is a price reduction given to customers."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Sign up for the store newsletter to get a 20% ________ on your first purchase.",
      options: ["discount", "destination", "colleague", "homework"],
      correctAnswer: "discount",
      explanation: "Newsletter signups typically offer a promotional price 'discount'."
    }
  },
  {
    id: "v-a2-6",
    word: "Download",
    phonetic: "/ˌdaʊnˈləʊd/",
    partOfSpeech: "verb / noun",
    level: "A2",
    category: "Technology",
    definitionEnglish: "To transfer data or files from the internet onto your computer or phone.",
    exampleSentence: "You can download the mobile app for free from the app store.",
    exampleSentences: [
      "You can download the mobile app for free from the app store.",
      "The video file took two minutes to download over Wi-Fi.",
      "Please download the attached PDF worksheet before class."
    ],
    collocations: ["download files", "download an app", "fast download speed", "download music"],
    synonyms: ["transfer", "save", "fetch", "retrieve"],
    antonyms: ["upload"],
    memoryTip: "Download = bringing data DOWN from the cloud to your local device.",
    dialogue: [
      { speaker: "Teacher", text: "Did everyone receive the listening exercise audio?" },
      { speaker: "Student", text: "Yes, I downloaded the MP3 file to my phone this morning." }
    ],
    practiceQuestion: {
      prompt: "What is the difference between 'download' and 'upload'?",
      hint: "Download brings data in; upload sends data out.",
      sampleAnswer: "To download means saving data from the internet to your device, while uploading means sending data from your device to the internet."
    },
    multipleChoiceQuestion: {
      question: "Which action describes transferring an online file to your phone?",
      options: ["Download", "Upload", "Delete", "Print"],
      correctIndex: 0,
      explanation: "Downloading is the process of getting files from the internet onto your device."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Click the blue button below to ________ the complete study guide.",
      options: ["download", "apologize", "hesitate", "accomplish"],
      correctAnswer: "download",
      explanation: "Websites provide buttons to 'download' study guides and worksheets."
    }
  },
  {
    id: "v-a2-7",
    word: "Apologize",
    phonetic: "/əˈpɒl.ə.dʒaɪz/",
    partOfSpeech: "verb",
    level: "A2",
    category: "Communication",
    definitionEnglish: "To express regret for something that one has done wrong or for an inconvenience.",
    exampleSentence: "I apologize for being late; the subway train was delayed.",
    exampleSentences: [
      "I apologize for being late; the subway train was delayed.",
      "He called his friend immediately to apologize for the misunderstanding.",
      "The airline apologized for the flight cancellation and offered hotel vouchers."
    ],
    collocations: ["apologize for", "sincerely apologize", "apologize to someone", "publicly apologize"],
    synonyms: ["say sorry", "express regret", "make an apology", "ask forgiveness"],
    antonyms: ["defend", "blame", "insult"],
    memoryTip: "Verb is 'apologize'; the noun is 'apology' (e.g., 'accept my apology').",
    dialogue: [
      { speaker: "Waiter", text: "I apologize for the delay with your dinner; the kitchen is very busy tonight." },
      { speaker: "Customer", text: "No problem at all, thank you for letting us know!" }
    ],
    practiceQuestion: {
      prompt: "Write a polite sentence apologizing for missing a scheduled phone call.",
      hint: "Use 'I sincerely apologize for missing...'",
      sampleAnswer: "I sincerely apologize for missing our phone call today; an urgent meeting came up."
    },
    multipleChoiceQuestion: {
      question: "Which preposition correctly follows the verb 'apologize' when stating the reason?",
      options: ["Apologize for", "Apologize about", "Apologize with", "Apologize by"],
      correctIndex: 0,
      explanation: "In English, we say 'apologize to someone for doing something'."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "The manager came out to ________ to the guests for the noise in the lobby.",
      options: ["apologize", "download", "accomplish", "negotiate"],
      correctAnswer: "apologize",
      explanation: "Expressing regret to guests for a problem is 'apologizing'."
    }
  },
  {
    id: "v-a2-8",
    word: "As soon as possible",
    phonetic: "/æz suːn æz ˈpɒs.ə.bəl/",
    partOfSpeech: "idiomatic phrase",
    level: "A2",
    category: "Common Phrases",
    definitionEnglish: "At the earliest possible time; with prompt urgency (often abbreviated as ASAP).",
    exampleSentence: "Please reply to the client's email as soon as possible.",
    exampleSentences: [
      "Please reply to the client's email as soon as possible.",
      "We will deliver your new refrigerator as soon as possible.",
      "Call me as soon as possible after your flight lands."
    ],
    collocations: ["reply as soon as possible", "as soon as possible (ASAP)", "return as soon as possible"],
    synonyms: ["promptly", "urgently", "without delay", "at your earliest convenience"],
    antonyms: ["at your leisure", "later", "eventually"],
    memoryTip: "Often abbreviated in business emails as 'ASAP'.",
    dialogue: [
      { speaker: "Doctor", text: "Please send the lab blood results to my office as soon as possible." },
      { speaker: "Nurse", text: "I will fax them immediately, doctor." }
    ],
    practiceQuestion: {
      prompt: "When was the last time you had to finish a project 'as soon as possible'?",
      hint: "Use 'I had to finish ... as soon as possible because...'",
      sampleAnswer: "I had to finish my assignment as soon as possible because the portal deadline was midnight."
    },
    multipleChoiceQuestion: {
      question: "What does the abbreviation 'ASAP' stand for?",
      options: ["As soon as possible", "Always send all papers", "After summer and spring", "At special access points"],
      correctIndex: 0,
      explanation: "ASAP stands for 'As Soon As Possible'."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Please let me know your arrival time ________ so I can pick you up from the airport.",
      options: ["as soon as possible", "by no means", "out of nowhere", "in the meantime"],
      correctAnswer: "as soon as possible",
      explanation: "'As soon as possible' conveys the desire for prompt information."
    }
  },

  // ================= B1 LEVEL (cont.) =================
  {
    id: "v-b1-6",
    word: "Convenient",
    phonetic: "/kənˈviː.ni.ənt/",
    partOfSpeech: "adjective",
    level: "B1",
    category: "Daily Life",
    definitionEnglish: "Fitting in well with a person's needs, activities, and plans; easy to use or access.",
    exampleSentence: "Living close to the metro station is extremely convenient for commuting to work.",
    exampleSentences: [
      "Living close to the metro station is extremely convenient for commuting to work.",
      "Is Wednesday afternoon convenient for our progress review?",
      "Online banking is very convenient because you can transfer money anywhere."
    ],
    collocations: ["convenient location", "convenient time", "highly convenient", "convenient way"],
    synonyms: ["handy", "accessible", "practical", "suitable", "user-friendly"],
    antonyms: ["inconvenient", "awkward", "troublesome", "cumbersome"],
    memoryTip: "Convenience store = a 24/7 store designed to be easy and quick to visit.",
    dialogue: [
      { speaker: "Colleague", text: "When would be a convenient time to discuss the new budget?" },
      { speaker: "Manager", text: "Tomorrow at 10:00 AM would be perfect for me." }
    ],
    practiceQuestion: {
      prompt: "What is the most convenient feature of your smartphone?",
      hint: "Use 'The most convenient feature for me is... because...'",
      sampleAnswer: "The most convenient feature for me is contactless mobile payments because I don't need to carry a wallet."
    },
    multipleChoiceQuestion: {
      question: "What is the opposite of 'convenient'?",
      options: ["Inconvenient", "Unconvenient", "Disconvenient", "Nonconvenient"],
      correctIndex: 0,
      explanation: "The correct negative prefix is 'in-', yielding 'inconvenient'."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Mobile food delivery apps offer a ________ way to order dinner on busy evenings.",
      options: ["convenient", "reluctant", "pivotal", "tedious"],
      correctAnswer: "convenient",
      explanation: "A service that makes everyday life easy and accessible is 'convenient'."
    }
  },
  {
    id: "v-b1-7",
    word: "Itinerary",
    phonetic: "/aɪˈtɪn.ər.ər.i/",
    partOfSpeech: "noun",
    level: "B1",
    category: "Travel",
    definitionEnglish: "A detailed plan or route for a journey, listing dates, times, and places to visit.",
    exampleSentence: "Our travel agent provided a detailed itinerary for our week in Italy.",
    exampleSentences: [
      "Our travel agent provided a detailed itinerary for our week in Italy.",
      "Visiting the ancient ruins is the first item on our travel itinerary tomorrow.",
      "The flight delay forced us to adjust our hotel itinerary."
    ],
    collocations: ["travel itinerary", "detailed itinerary", "plan an itinerary", "packed itinerary"],
    synonyms: ["travel schedule", "route", "agenda", "tour plan"],
    antonyms: [],
    memoryTip: "'Itinerant' means traveling from place to place. Itinerary = your travel timetable.",
    dialogue: [
      { speaker: "Tour Guide", text: "Here is your weekend itinerary with all museum reservation times." },
      { speaker: "Tourist", text: "Great! It looks like we have plenty of time for sightseeing and dinner." }
    ],
    practiceQuestion: {
      prompt: "What is one activity you always put on your vacation itinerary?",
      hint: "Use 'On my travel itinerary, I always include...'",
      sampleAnswer: "On my travel itinerary, I always include visiting local food markets and art museums."
    },
    multipleChoiceQuestion: {
      question: "What does an 'itinerary' contain?",
      options: ["A planned schedule of locations, flights, and activities for a trip", "A list of food ingredients", "A receipt from a hotel", "A train ticket only"],
      correctIndex: 0,
      explanation: "An itinerary is a structured schedule or plan for a trip."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "The tour guide handed each traveler a copy of the 5-day sightseeing ________.",
      options: ["itinerary", "homework", "colleague", "subway"],
      correctAnswer: "itinerary",
      explanation: "A schedule of sightseeing and stops is called an 'itinerary'."
    }
  },
  {
    id: "v-b1-8",
    word: "Curriculum",
    phonetic: "/kəˈrɪk.jə.ləm/",
    partOfSpeech: "noun",
    level: "B1",
    category: "Education",
    definitionEnglish: "The subjects comprising a course of study in a school or college.",
    exampleSentence: "The English curriculum includes speaking, listening, reading, and writing modules.",
    exampleSentences: [
      "The English curriculum includes speaking, listening, reading, and writing modules.",
      "The ministry updated the national science curriculum to include computer coding.",
      "Teachers work together to design a challenging curriculum for advanced learners."
    ],
    collocations: ["school curriculum", "core curriculum", "curriculum development", "extracurricular"],
    synonyms: ["syllabus", "course of study", "academic program"],
    antonyms: [],
    memoryTip: "Think of 'curriculum vitae' (CV) — the story of your education and career journey.",
    dialogue: [
      { speaker: "Parent", text: "Does the school curriculum offer foreign languages in middle school?" },
      { speaker: "Principal", text: "Yes, our curriculum offers both French and Spanish starting in grade 6." }
    ],
    practiceQuestion: {
      prompt: "What topic would you like to see added to modern school curriculums?",
      hint: "Use 'I believe the curriculum should include... because...'",
      sampleAnswer: "I believe the curriculum should include financial literacy and communication psychology."
    },
    multipleChoiceQuestion: {
      question: "What is the plural form of the academic word 'curriculum'?",
      options: ["Curricula (or curriculums)", "Curriculies", "Curriculumies", "Curricules"],
      correctIndex: 0,
      explanation: "Latin neuter noun plural is 'curricula' (or the English plural 'curriculums')."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "The school introduced interactive digital labs into the STEM ________ this year.",
      options: ["curriculum", "itinerary", "discount", "luggage"],
      correctAnswer: "curriculum",
      explanation: "The academic course of study in a school is the 'curriculum'."
    }
  },

  // ================= B2 LEVEL (cont.) =================
  {
    id: "v-b2-5",
    word: "Subtle",
    phonetic: "/ˈsʌt.əl/",
    partOfSpeech: "adjective",
    level: "B2",
    category: "Daily Life",
    definitionEnglish: "So delicate or precise as to be difficult to analyze, notice, or describe.",
    exampleSentence: "There is a subtle difference in meaning between 'say' and 'tell'.",
    exampleSentences: [
      "There is a subtle difference in meaning between 'say' and 'tell'.",
      "The perfume has a subtle hint of lavender and vanilla.",
      "He gave a subtle nod across the room to indicate it was time to leave."
    ],
    collocations: ["subtle difference", "subtle hint", "subtle change", "subtle flavor"],
    synonyms: ["understated", "delicate", "nuanced", "faint", "refined"],
    antonyms: ["obvious", "blatant", "crude", "pronounced"],
    memoryTip: "The 'b' is completely SILENT! Pronounced exactly like 'suttle'.",
    dialogue: [
      { speaker: "Art Critic", text: "Notice the subtle shift from deep blue to turquoise in this landscape." },
      { speaker: "Visitor", text: "It gives the entire painting such a calm, atmospheric depth." }
    ],
    practiceQuestion: {
      prompt: "Give an example of two English words that have subtle differences in meaning.",
      hint: "Think about 'listen' vs 'hear' or 'house' vs 'home'.",
      sampleAnswer: "'House' refers to the physical building, while 'home' carries a subtle emotional sense of warmth and belonging."
    },
    multipleChoiceQuestion: {
      question: "How is the word 'subtle' pronounced in English?",
      options: ["/ˈsʌt.əl/ (the 'b' is silent)", "/ˈsʌb.təl/ (the 'b' is loudly voiced)", "/suːb.taɪl/", "/sʌb.tleɪ/"],
      correctIndex: 0,
      explanation: "In 'subtle', the letter 'b' is completely silent: /ˈsʌt.əl/."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "A trained sommelier can detect ________ undertones of oak and berry in aged wine.",
      options: ["subtle", "reluctant", "ambiguous", "clumsy"],
      correctAnswer: "subtle",
      explanation: "Delicate, nuanced flavors that are not overpowering are 'subtle'."
    }
  },
  {
    id: "v-b2-6",
    word: "Efficient",
    phonetic: "/ɪˈfɪʃ.ənt/",
    partOfSpeech: "adjective",
    level: "B2",
    category: "Work",
    definitionEnglish: "Achieving maximum productivity with minimum wasted effort, expense, or time.",
    exampleSentence: "Automating routine data entry made our department significantly more efficient.",
    exampleSentences: [
      "Automating routine data entry made our department significantly more efficient.",
      "Electric heat pumps are an efficient way to warm homes during winter.",
      "She is an efficient project manager who always delivers milestones ahead of deadlines."
    ],
    collocations: ["highly efficient", "energy-efficient", "cost-efficient", "efficient workflow"],
    synonyms: ["productive", "streamlined", "competent", "cost-effective"],
    antonyms: ["inefficient", "wasteful", "cumbersome", "sluggish"],
    memoryTip: "Effective = achieves the goal. Efficient = achieves the goal using minimal time/energy.",
    dialogue: [
      { speaker: "Operations Director", text: "How can we reduce order fulfillment times?" },
      { speaker: "Logistics Lead", text: "Reorganizing the warehouse shelves will create a much more efficient picking path." }
    ],
    practiceQuestion: {
      prompt: "What tool or technique makes your daily study schedule most efficient?",
      hint: "Use 'An efficient technique I use is...'",
      sampleAnswer: "An efficient technique I use is the Pomodoro method: 25 minutes of intense focus followed by a 5-minute break."
    },
    multipleChoiceQuestion: {
      question: "What does an 'energy-efficient' appliance do?",
      options: ["Performs its task using the least amount of electricity possible", "Uses only batteries", "Produces solar power itself", "Runs continuously without turning off"],
      correctIndex: 0,
      explanation: "Energy-efficient devices achieve their purpose with minimal wasted electricity."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "High-speed rail is a fast and ________ alternative to domestic short-haul flights.",
      options: ["efficient", "reluctant", "ambiguous", "hesitant"],
      correctAnswer: "efficient",
      explanation: "Systems that maximize output while minimizing time/energy waste are 'efficient'."
    }
  },
  {
    id: "v-b2-7",
    word: "Expedition",
    phonetic: "/ˌek.spəˈdɪʃ.ən/",
    partOfSpeech: "noun",
    level: "B2",
    category: "Travel",
    definitionEnglish: "A journey undertaken by a group of people with a particular purpose, especially exploration or research.",
    exampleSentence: "The scientists embarked on a four-month expedition to study polar ice melting.",
    exampleSentences: [
      "The scientists embarked on a four-month expedition to study polar ice melting.",
      "Our weekend shopping expedition turned into an exhausting marathon.",
      "He led a courageous expedition deep into the Amazon rainforest."
    ],
    collocations: ["scientific expedition", "embark on an expedition", "climbing expedition", "polar expedition"],
    synonyms: ["exploration", "voyage", "trek", "mission", "safari"],
    antonyms: [],
    memoryTip: "'Ex-' (out) + 'ped' (foot). An expedition is traveling out on foot/journey.",
    dialogue: [
      { speaker: "Biologist", text: "Are all supplies packed for the jungle expedition?" },
      { speaker: "Field Guide", text: "Yes, satellite phones, first aid kits, and water purifiers are secured." }
    ],
    practiceQuestion: {
      prompt: "If you could join any scientific or historical expedition, where would you go?",
      hint: "Use 'If I could join an expedition, I would explore...'",
      sampleAnswer: "If I could join an expedition, I would explore deep-sea oceanic trenches to discover new marine species."
    },
    multipleChoiceQuestion: {
      question: "What distinguishes an 'expedition' from an ordinary holiday trip?",
      options: ["An expedition has a defined purpose such as scientific research or exploration", "An expedition is always free", "An expedition never involves walking", "An expedition lasts only one hour"],
      correctIndex: 0,
      explanation: "Expeditions are purposeful journeys organized for discovery, research, or specific goals."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "The archaeological ________ uncovered ruins of a 2,000-year-old Roman amphitheater.",
      options: ["expedition", "colleague", "subway", "discount"],
      correctAnswer: "expedition",
      explanation: "A focused research or exploration journey is an 'expedition'."
    }
  },
  {
    id: "v-b2-8",
    word: "In a nutshell",
    phonetic: "/ɪn ə ˈnʌt.ʃel/",
    partOfSpeech: "idiomatic phrase",
    level: "B2",
    category: "Common Phrases",
    definitionEnglish: "In the fewest possible words; summarized very briefly.",
    exampleSentence: "In a nutshell, the new regulation requires all companies to reduce carbon emissions by 30%.",
    exampleSentences: [
      "In a nutshell, the new regulation requires all companies to reduce carbon emissions by 30%.",
      "That is our three-year expansion strategy in a nutshell.",
      "Could you explain the plot of the novel to me in a nutshell?"
    ],
    collocations: ["put it in a nutshell", "in a nutshell, we believe", "explain in a nutshell"],
    synonyms: ["briefly", "in short", "in summary", "to put it concisely"],
    antonyms: ["at great length", "in exhaustive detail", "wordily"],
    memoryTip: "Imagine squeezing a big complex story into something as tiny as a walnut shell.",
    dialogue: [
      { speaker: "Executive", text: "I have only two minutes before my flight. What is the status of the merger?" },
      { speaker: "Lawyer", text: "In a nutshell, both boards approved the terms and we sign on Monday." }
    ],
    practiceQuestion: {
      prompt: "Describe your native hometown 'in a nutshell' in one sentence.",
      hint: "Start with 'In a nutshell, my hometown is...'",
      sampleAnswer: "In a nutshell, my hometown is a sunny coastal city famous for historic architecture and fresh seafood."
    },
    multipleChoiceQuestion: {
      question: "What does the idiom 'in a nutshell' mean?",
      options: ["Summarized very concisely in few words", "Inside a hard shell", "Confusing and complicated", "Secretly without anyone knowing"],
      correctIndex: 0,
      explanation: "'In a nutshell' means stating the essence of something in very brief terms."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "To put our marketing results ________, customer acquisitions grew by 45% this quarter.",
      options: ["in a nutshell", "by all means", "out of the blue", "on thin ice"],
      correctAnswer: "in a nutshell",
      explanation: "'In a nutshell' introduces a concise, high-level summary."
    }
  },

  // ================= C1 LEVEL (cont.) =================
  {
    id: "v-c1-5",
    word: "Meticulous",
    phonetic: "/məˈtɪk.jə.ləs/",
    partOfSpeech: "adjective",
    level: "C1",
    category: "Work",
    definitionEnglish: "Showing great attention to detail; very careful and precise.",
    exampleSentence: "The forensic accountant performed a meticulous review of seven years of financial records.",
    exampleSentences: [
      "The forensic accountant performed a meticulous review of seven years of financial records.",
      "Through meticulous preparation and daily rehearsals, she delivered a flawless speech.",
      "The antique restoration required meticulous craftsmanship and patience."
    ],
    collocations: ["meticulous attention to detail", "meticulous planning", "meticulous research", "meticulous records"],
    synonyms: ["scrupulous", "painstaking", "thorough", "fastidious", "rigorous"],
    antonyms: ["careless", "sloppy", "negligent", "slapdash"],
    memoryTip: "Meticulous people never cut corners; every millimeter and comma is checked.",
    dialogue: [
      { speaker: "Surgeon", text: "Every surgical instrument must undergo meticulous sterilization before the procedure." },
      { speaker: "Nurse", text: "Understood, all trays have passed dual inspection." }
    ],
    practiceQuestion: {
      prompt: "In which area of your professional or personal work do you need to be most meticulous?",
      hint: "Use 'I must be meticulous when... because...'",
      sampleAnswer: "I must be meticulous when writing computer code and financial reports because small errors can cause system failures."
    },
    multipleChoiceQuestion: {
      question: "Which quality describes a 'meticulous researcher'?",
      options: ["They verify every fact, source, and footnote with extreme care", "They rush to finish early", "They ignore conflicting data", "They guess the results"],
      correctIndex: 0,
      explanation: "A meticulous person pays rigorous, painstaking attention to every single detail."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "The aerospace engineers conducted ________ safety inspections before approving the launch.",
      options: ["meticulous", "vague", "impromptu", "superficial"],
      correctAnswer: "meticulous",
      explanation: "Rigorous, detailed inspections are described as 'meticulous'."
    }
  },
  {
    id: "v-c1-6",
    word: "Erudite",
    phonetic: "/ˈer.ʊ.daɪt/",
    partOfSpeech: "adjective",
    level: "C1",
    category: "Education",
    definitionEnglish: "Having or showing great knowledge or learning; scholarly.",
    exampleSentence: "The professor delivered an erudite lecture on the sociopolitical roots of Renaissance philosophy.",
    exampleSentences: [
      "The professor delivered an erudite lecture on the sociopolitical roots of Renaissance philosophy.",
      "Her essays are characterized by erudite references to classical literature and modern linguistics.",
      "The book review praised the author for his erudite yet accessible prose."
    ],
    collocations: ["erudite scholar", "erudite discussion", "erudite commentary", "profoundly erudite"],
    synonyms: ["scholarly", "learned", "intellectual", "well-read", "cultivated"],
    antonyms: ["ignorant", "ill-informed", "uncultured", "shallow"],
    memoryTip: "'E-' (out of) + 'rudis' (rude / unpolished). Erudite = polished by vast education.",
    dialogue: [
      { speaker: "Student", text: "Why is Dr. Vance revered by the faculty?" },
      { speaker: "Dean", text: "She is not only deeply erudite across multiple disciplines, but also remarkably humble." }
    ],
    practiceQuestion: {
      prompt: "What book or lecture have you encountered that you would describe as 'erudite'?",
      hint: "Use 'I found ... to be exceptionally erudite because...'",
      sampleAnswer: "I found Yuval Noah Harari's lectures to be exceptionally erudite because they weave history, biology, and philosophy seamlessly."
    },
    multipleChoiceQuestion: {
      question: "What does it mean if an essay is 'erudite'?",
      options: ["It demonstrates deep scholarship, knowledge, and intellectual refinement", "It is written in rude slang", "It contains only cartoon illustrations", "It was written without research"],
      correctIndex: 0,
      explanation: "Erudite means showing extensive scholarship and profound intellectual learning."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "The symposium featured ________ keynote presentations from leading global climate scientists.",
      options: ["erudite", "tedious", "reluctant", "casual"],
      correctAnswer: "erudite",
      explanation: "Scholarly, deeply learned presentations are described as 'erudite'."
    }
  },
  {
    id: "v-c1-7",
    word: "Sojourn",
    phonetic: "/ˈsɒdʒ.ən/",
    partOfSpeech: "noun / verb",
    level: "C1",
    category: "Travel",
    definitionEnglish: "A temporary stay in a place that is not one's home.",
    exampleSentence: "During his brief sojourn in Vienna, the composer wrote his fifth symphony.",
    exampleSentences: [
      "During his brief sojourn in Vienna, the composer wrote his fifth symphony.",
      "Her six-month sojourn in Kyoto transformed her artistic perspective on ceramics.",
      "After a peaceful sojourn in the countryside, they returned refreshed to the capital."
    ],
    collocations: ["brief sojourn", "temporary sojourn", "pleasant sojourn", "sojourn abroad"],
    synonyms: ["temporary stay", "stopover", "residence", "visit"],
    antonyms: ["permanent relocation", "emigration"],
    memoryTip: "From French 'séjour' (stay). A sojourn is a poetic, elevated term for a temporary visit.",
    dialogue: [
      { speaker: "Host", text: "How long will your sojourn in Oxford last?" },
      { speaker: "Visiting Fellow", text: "I will be conducting archival research here for the autumn term." }
    ],
    practiceQuestion: {
      prompt: "If you could take a one-month sojourn anywhere in the world to write a book, where would you choose?",
      hint: "Use 'I would choose a sojourn in... because...'",
      sampleAnswer: "I would choose a sojourn in a coastal cottage in Ireland because the ocean breeze and quiet atmosphere foster creativity."
    },
    multipleChoiceQuestion: {
      question: "What is a 'sojourn'?",
      options: ["A temporary stay in a place", "A permanent citizenship", "A round-trip train ticket", "A lost passport"],
      correctIndex: 0,
      explanation: "A sojourn is a temporary visit or stay in a place."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "His memorable ________ in the Swiss Alps inspired a famous collection of landscape poetry.",
      options: ["sojourn", "discount", "homework", "colleague"],
      correctAnswer: "sojourn",
      explanation: "A stay or temporary residence in a picturesque place is a 'sojourn'."
    }
  },
  {
    id: "v-c1-8",
    word: "Touch base",
    phonetic: "/tʌtʃ beɪs/",
    partOfSpeech: "idiomatic phrase",
    level: "C1",
    category: "Common Phrases",
    definitionEnglish: "To briefly make contact or communicate with someone to check progress, status, or plans.",
    exampleSentence: "Let's touch base next Monday to review the updated quarterly projections.",
    exampleSentences: [
      "Let's touch base next Monday to review the updated quarterly projections.",
      "I just wanted to touch base and ensure you received the signed contract.",
      "The project managers touch base every morning for a ten-minute standup call."
    ],
    collocations: ["touch base with someone", "touch base next week", "quickly touch base", "touch base on a project"],
    synonyms: ["check in", "make contact", "confer briefly", "reconnect"],
    antonyms: ["sever contact", "ignore", "lose touch"],
    memoryTip: "From baseball (touching base). In business English, it means a quick check-in.",
    dialogue: [
      { speaker: "Client", text: "Thanks for sending over the creative wireframes." },
      { speaker: "Account Lead", text: "My pleasure! Let's touch base on Thursday afternoon once your team has reviewed them." }
    ],
    practiceQuestion: {
      prompt: "Write a short professional email closing asking to 'touch base' later in the week.",
      hint: "Use 'I look forward to touching base with you on...'",
      sampleAnswer: "Thank you for the update. Let's touch base on Thursday to finalize the deliverables."
    },
    multipleChoiceQuestion: {
      question: "In business English, what does 'let's touch base' mean?",
      options: ["Let's briefly communicate or check in with each other", "Let's play baseball", "Let's cancel our partnership", "Let's build a new office foundation"],
      correctIndex: 0,
      explanation: "'Touch base' is widely used in professional English for a brief catch-up or status check."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "I will ________ with our legal team tomorrow morning and give you their feedback by noon.",
      options: ["touch base", "by all means", "in a nutshell", "take for granted"],
      correctAnswer: "touch base",
      explanation: "'Touch base' means checking in or conferring with a team."
    }
  },
  {
    id: "v-a2-1",
    word: "Comfortable",
    phonetic: "/ˈkʌm.fər.tə.bəl/",
    partOfSpeech: "adjective",
    level: "A2",
    category: "Daily Life",
    definitionEnglish: "Giving physical relaxation and ease, free from pain or stiffness.",
    exampleSentence: "These new running shoes are lightweight and extremely comfortable.",
    exampleSentences: [
      "These new running shoes are lightweight and extremely comfortable.",
      "Make yourself comfortable on the sofa while I brew some tea.",
      "She feels comfortable speaking English with her classmates."
    ],
    collocations: ["feel comfortable", "comfortable clothes", "comfortable chair", "make yourself comfortable"],
    synonyms: ["cozy", "relaxing", "pleasant", "snug"],
    antonyms: ["uncomfortable", "stiff", "painful"],
    memoryTip: "Notice the pronunciation rhythm: /ˈkʌmf.tə.bəl/ (3 syllables in spoken English).",
    dialogue: [
      { speaker: "Host", text: "Welcome to our home! Please sit down and make yourself comfortable." },
      { speaker: "Guest", text: "Thank you! This armchair is so comfortable." }
    ],
    practiceQuestion: {
      prompt: "Describe your favorite comfortable spot at home.",
      hint: "Use 'My most comfortable spot is... because...'",
      sampleAnswer: "My most comfortable spot is the reading chair next to the window because it has soft cushions."
    },
    multipleChoiceQuestion: {
      question: "What is the opposite of 'comfortable'?",
      options: ["Uncomfortable", "Incomfortable", "Discomfortable", "Noncomfortable"],
      correctIndex: 0,
      explanation: "The negative prefix for comfortable is 'un-', creating 'uncomfortable'."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Wear ________ shoes because we will be walking through the museum for hours.",
      options: ["comfortable", "reluctant", "ambiguous", "pivotal"],
      correctAnswer: "comfortable",
      explanation: "Walking for a long duration requires supportive and 'comfortable' footwear."
    }
  },
  {
    id: "v-a2-2",
    word: "Opportunity",
    phonetic: "/ˌɒp.əˈtjuː.nə.ti/",
    partOfSpeech: "noun",
    level: "A2",
    category: "Work",
    definitionEnglish: "A set of circumstances that makes it possible to do something advantageous.",
    exampleSentence: "Working abroad is a fantastic opportunity to improve your career and language skills.",
    exampleSentences: [
      "Working abroad is a fantastic opportunity to improve your career and language skills.",
      "Don't miss the opportunity to ask questions at the end of the seminar.",
      "This internship gave her an excellent opportunity to learn real-world marketing."
    ],
    collocations: ["golden opportunity", "job opportunity", "seize an opportunity", "take the opportunity"],
    synonyms: ["chance", "opening", "occasion", "prospect"],
    antonyms: ["misfortune", "obstacle"],
    memoryTip: "Opportunity knocks at your door — be ready to open it!",
    dialogue: [
      { speaker: "Mentor", text: "Our partner branch in London is looking for a bilingual coordinator." },
      { speaker: "Trainee", text: "That sounds like a golden opportunity! I will submit my application." }
    ],
    practiceQuestion: {
      prompt: "What language opportunity are you most excited about this year?",
      hint: "Use 'I want to seize the opportunity to...'",
      sampleAnswer: "I want to seize the opportunity to speak English fluently in international meetings."
    },
    multipleChoiceQuestion: {
      question: "Which phrase means 'to make use of a great chance when it appears'?",
      options: ["Take the opportunity", "Lose the opportunity", "Forget the opportunity", "Break the opportunity"],
      correctIndex: 0,
      explanation: "'Take the opportunity' or 'seize the opportunity' means acting on a favorable chance."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Studying at university provides a great ________ to meet lifelong friends.",
      options: ["opportunity", "luggage", "invoice", "receipt"],
      correctAnswer: "opportunity",
      explanation: "A favorable occasion or chance to do something positive is an 'opportunity'."
    }
  },
  {
    id: "v-a2-3",
    word: "Destination",
    phonetic: "/ˌdes.tɪˈneɪ.ʃən/",
    partOfSpeech: "noun",
    level: "A2",
    category: "Travel",
    definitionEnglish: "The place to which someone or something is going or being sent.",
    exampleSentence: "After ten hours of driving, we finally reached our holiday destination.",
    exampleSentences: [
      "After ten hours of driving, we finally reached our holiday destination.",
      "Paris remains one of the world's most popular tourist destinations.",
      "Please confirm the final destination of your shipment."
    ],
    collocations: ["tourist destination", "final destination", "holiday destination", "reach a destination"],
    synonyms: ["endpoint", "goal", "target location", "stop"],
    antonyms: ["origin", "starting point"],
    memoryTip: "Destiny = where you are headed in life. Destination = where you are headed on a journey.",
    dialogue: [
      { speaker: "Train Conductor", text: "Tickets, please! Where is your final destination?" },
      { speaker: "Passenger", text: "We are traveling all the way to Edinburgh." }
    ],
    practiceQuestion: {
      prompt: "What is your dream travel destination and why?",
      hint: "Use 'My dream travel destination is... because...'",
      sampleAnswer: "My dream travel destination is Tokyo because I love its futuristic technology and culture."
    },
    multipleChoiceQuestion: {
      question: "What does 'destination' refer to on a travel itinerary?",
      options: ["The place where your journey ends", "The person who bought the ticket", "The time the plane leaves", "The price of the flight"],
      correctIndex: 0,
      explanation: "The destination is the intended ending location of a trip."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "The cruise ship will arrive at its first tropical ________ early tomorrow morning.",
      options: ["destination", "colleague", "homework", "appointment"],
      correctAnswer: "destination",
      explanation: "The place a ship or traveler is traveling toward is the 'destination'."
    }
  },
  {
    id: "v-a2-4",
    word: "Improvement",
    phonetic: "/ɪmˈpruːv.mənt/",
    partOfSpeech: "noun",
    level: "A2",
    category: "Education",
    definitionEnglish: "The process of making something better, or the resulting higher quality.",
    exampleSentence: "His English pronunciation showed tremendous improvement after two weeks of practice.",
    exampleSentences: [
      "His English pronunciation showed tremendous improvement after two weeks of practice.",
      "There is always room for improvement in essay writing.",
      "The school made several improvements to the student computer lab."
    ],
    collocations: ["show improvement", "room for improvement", "continuous improvement", "marked improvement"],
    synonyms: ["progress", "enhancement", "advancement", "betterment"],
    antonyms: ["deterioration", "decline", "worsening"],
    memoryTip: "Verb 'improve' + suffix '-ment' = the noun state of getting better.",
    dialogue: [
      { speaker: "Teacher", text: "Your latest test score went up from 70% to 92%!" },
      { speaker: "Student", text: "Thank you! I am really proud of the improvement." }
    ],
    practiceQuestion: {
      prompt: "In which English skill have you noticed the most improvement recently?",
      hint: "Use 'I have noticed great improvement in my...'",
      sampleAnswer: "I have noticed great improvement in my listening comprehension and vocabulary recall."
    },
    multipleChoiceQuestion: {
      question: "Which idiom means that something can still become higher in quality?",
      options: ["Room for improvement", "Floor for improvement", "Door of improvement", "Window of progress"],
      correctIndex: 0,
      explanation: "'There is room for improvement' is the standard English idiom."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Consistent daily revision leads to rapid ________ in language fluency.",
      options: ["improvement", "luggage", "subway", "receipt"],
      correctAnswer: "improvement",
      explanation: "Daily practice creates positive progress and 'improvement'."
    }
  },

  // ================= B1 LEVEL =================
  {
    id: "v-b1-1",
    word: "Accomplish",
    phonetic: "/əˈkʌm.plɪʃ/",
    partOfSpeech: "verb",
    level: "B1",
    category: "Work",
    definitionEnglish: "To achieve or complete something successfully after sustained effort.",
    exampleSentence: "With dedication and consistent practice, you can accomplish your fluency goals.",
    exampleSentences: [
      "With dedication and consistent practice, you can accomplish your fluency goals.",
      "The engineering team accomplished all major objectives ahead of schedule.",
      "She felt proud of what she had accomplished during her university years."
    ],
    collocations: ["accomplish a goal", "accomplish a mission", "accomplish a task", "accomplish a milestone"],
    synonyms: ["achieve", "fulfill", "attain", "execute"],
    antonyms: ["fail", "abandon", "neglect"],
    memoryTip: "Think of 'complete' + 'polish' — to carry something out to the very finish.",
    dialogue: [
      { speaker: "Team Lead", text: "Did we finish the client's data migration on time?" },
      { speaker: "Engineer", text: "Yes, we accomplished the full transfer without a single bug." }
    ],
    practiceQuestion: {
      prompt: "What is a major personal goal you want to accomplish this month?",
      hint: "Use 'This month, I aim to accomplish...'",
      sampleAnswer: "This month, I aim to accomplish reading two complete English books and mastering 100 new words."
    },
    multipleChoiceQuestion: {
      question: "Which noun collocates naturally with 'accomplish'?",
      options: ["A goal", "A mistake", "A problem", "An accident"],
      correctIndex: 0,
      explanation: "We accomplish goals, missions, or tasks successfully."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "By working collaboratively, the team managed to ________ their quarterly target.",
      options: ["accomplish", "hesitate", "postpone", "contradict"],
      correctAnswer: "accomplish",
      explanation: "'Accomplish a target/goal' means successfully reaching it."
    }
  },
  {
    id: "v-b1-2",
    word: "Negotiate",
    phonetic: "/nəˈɡəʊ.ʃi.eɪt/",
    partOfSpeech: "verb",
    level: "B1",
    category: "Business",
    definitionEnglish: "To discuss something with someone in order to reach a mutual agreement or deal.",
    exampleSentence: "The union representatives met with management to negotiate better working hours.",
    exampleSentences: [
      "The union representatives met with management to negotiate better working hours.",
      "She managed to negotiate a 15% discount on the wholesale order.",
      "Experienced diplomats are skilled at negotiating peace treaties under pressure."
    ],
    collocations: ["negotiate a contract", "negotiate terms", "negotiate a salary", "successfully negotiate"],
    synonyms: ["bargain", "mediate", "confer", "settle"],
    antonyms: ["dictate", "impose", "reject"],
    memoryTip: "Negotiation is a conversation where both sides find middle ground.",
    dialogue: [
      { speaker: "Buyer", text: "Your listed price is slightly higher than our allocated budget." },
      { speaker: "Supplier", text: "If you place an order for 500 units, we can negotiate a flexible price rate." }
    ],
    practiceQuestion: {
      prompt: "Have you ever negotiated a price at a market or store? How did it go?",
      hint: "Use 'I tried to negotiate the price of... by...'",
      sampleAnswer: "I tried to negotiate the price of a souvenir at the market by asking for a discount on two items."
    },
    multipleChoiceQuestion: {
      question: "What does it mean to 'negotiate terms'?",
      options: ["Discuss conditions until both parties agree", "Cancel the contract immediately", "Sign without reading", "Refuse to communicate"],
      correctIndex: 0,
      explanation: "Negotiating terms involves discussing and agreeing upon specific rules or conditions."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Before signing the agreement, the lawyers met to ________ the payment schedule.",
      options: ["negotiate", "memorize", "pronounce", "exaggerate"],
      correctAnswer: "negotiate",
      explanation: "Parties meet to discuss and agree upon (negotiate) financial schedules."
    }
  },
  {
    id: "v-b1-3",
    word: "Innovation",
    phonetic: "/ˌɪn.əˈveɪ.ʃən/",
    partOfSpeech: "noun",
    level: "B1",
    category: "Technology",
    definitionEnglish: "A new idea, method, or device that brings significant improvements.",
    exampleSentence: "Technological innovation has revolutionized how people collaborate across borders.",
    exampleSentences: [
      "Technological innovation has revolutionized how people collaborate across borders.",
      "The company invests heavily in research and innovation every quarter.",
      "Solar battery breakthroughs are an exciting innovation in green energy."
    ],
    collocations: ["technological innovation", "foster innovation", "latest innovation", "product innovation"],
    synonyms: ["novelty", "breakthrough", "modernization", "advancement"],
    antonyms: ["tradition", "stagnation", "obsolescence"],
    memoryTip: "'Nova' means new in Latin. Innovation = bringing in something brand new.",
    dialogue: [
      { speaker: "Investor", text: "What makes your mobile application stand out from competitors?" },
      { speaker: "Founder", text: "Our main innovation is real-time AI speech feedback integrated directly into chat." }
    ],
    practiceQuestion: {
      prompt: "Which modern technological innovation has had the biggest impact on your daily life?",
      hint: "Use 'In my opinion, the innovation of... has changed...'",
      sampleAnswer: "In my opinion, the innovation of high-speed smartphones has transformed how I learn and communicate."
    },
    multipleChoiceQuestion: {
      question: "Which word is a close synonym of 'innovation'?",
      options: ["Breakthrough", "Mistake", "History", "Delay"],
      correctIndex: 0,
      explanation: "A breakthrough or pioneering novelty is an innovation."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Continuous ________ is essential for technology companies to remain competitive.",
      options: ["innovation", "hesitation", "reluctance", "baggage"],
      correctAnswer: "innovation",
      explanation: "Continuous development of new ideas (innovation) keeps tech companies ahead."
    }
  },
  {
    id: "v-b1-4",
    word: "Effective",
    phonetic: "/ɪˈfek.tɪv/",
    partOfSpeech: "adjective",
    level: "B1",
    category: "Communication",
    definitionEnglish: "Successful in producing a desired or intended result.",
    exampleSentence: "Active listening is one of the most effective communication skills in leadership.",
    exampleSentences: [
      "Active listening is one of the most effective communication skills in leadership.",
      "The new marketing campaign was highly effective at attracting younger users.",
      "Spaced repetition is an effective technique for memorizing new vocabulary."
    ],
    collocations: ["highly effective", "cost-effective", "effective communication", "effective solution"],
    synonyms: ["productive", "efficient", "impactful", "successful"],
    antonyms: ["ineffective", "useless", "unproductive"],
    memoryTip: "Effect = the result. Effective = produces the exact good result you wanted.",
    dialogue: [
      { speaker: "Professor", text: "How did your study group prepare for the final exam?" },
      { speaker: "Student", text: "We used flashcards and practice quizzes; it was a very effective method." }
    ],
    practiceQuestion: {
      prompt: "What is the most effective habit you use to practice English every day?",
      hint: "Use 'The most effective method for me is...'",
      sampleAnswer: "The most effective method for me is speaking aloud for ten minutes each morning."
    },
    multipleChoiceQuestion: {
      question: "If a medicine is 'effective', what does that mean?",
      options: ["It works well and cures the symptom", "It tastes sweet", "It is very expensive", "It has expired"],
      correctIndex: 0,
      explanation: "'Effective' means it accomplishes the intended purpose successfully."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Visual diagrams provide an ________ way to explain complex grammar structures.",
      options: ["effective", "unwilling", "ambiguous", "reluctant"],
      correctAnswer: "effective",
      explanation: "A method that works well and yields great clarity is 'effective'."
    }
  },
  {
    id: "v-b1-5",
    word: "By all means",
    phonetic: "/baɪ ɔːl ˈmiːnz/",
    partOfSpeech: "idiomatic phrase",
    level: "B1",
    category: "Common Phrases",
    definitionEnglish: "Used to give emphatic permission or encouragement; certainly or of course.",
    exampleSentence: "If you have any further questions about the course, by all means ask your instructor.",
    exampleSentences: [
      "If you have any further questions about the course, by all means ask your instructor.",
      "A: 'May I borrow this dictionary?' B: 'By all means, take it!'",
      "By all means, feel free to invite your colleagues to the presentation."
    ],
    collocations: ["by all means possible", "by all means ask", "by all means join us"],
    synonyms: ["certainly", "of course", "definitely", "without hesitation"],
    antonyms: ["by no means", "under no circumstances", "absolutely not"],
    memoryTip: "The opposite is 'by no means' (never / definitely not).",
    dialogue: [
      { speaker: "Visitor", text: "Could I take a photo of this beautiful painting?" },
      { speaker: "Curator", text: "By all means! Just ensure your camera flash is turned off." }
    ],
    practiceQuestion: {
      prompt: "Write a short dialogue where someone asks to use your laptop and you give permission using 'by all means'.",
      hint: "Use 'By all means, go ahead!'",
      sampleAnswer: "A: Can I check my email on your computer? B: By all means, go ahead!"
    },
    multipleChoiceQuestion: {
      question: "What does the phrase 'by all means' express?",
      options: ["Enthusiastic permission or agreement", "A strong refusal", "A doubt or hesitation", "A physical direction"],
      correctIndex: 0,
      explanation: "'By all means' expresses polite and enthusiastic agreement ('certainly')."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "If you want to review the lesson recordings again, ________ do so on your dashboard.",
      options: ["by all means", "in no way", "hardly ever", "out of order"],
      correctAnswer: "by all means",
      explanation: "'By all means' warmly encourages the student to proceed."
    }
  },

  // ================= B2 LEVEL =================
  {
    id: "v-b2-1",
    word: "Ambiguous",
    phonetic: "/æmˈbɪɡ.ju.əs/",
    partOfSpeech: "adjective",
    level: "B2",
    category: "Communication",
    definitionEnglish: "Open to more than one interpretation; not having a clear, definite meaning.",
    exampleSentence: "The spokesperson gave an ambiguous statement that left reporters confused about the policy.",
    exampleSentences: [
      "The spokesperson gave an ambiguous statement that left reporters confused about the policy.",
      "Contract clauses must be written clearly so they do not remain ambiguous in court.",
      "His ambiguous facial expression made it hard to tell whether he was joking or serious."
    ],
    collocations: ["ambiguous statement", "remain ambiguous", "deliberately ambiguous", "morally ambiguous"],
    synonyms: ["vague", "equivocal", "obscure", "unclear"],
    antonyms: ["clear", "explicit", "unambiguous", "lucid"],
    memoryTip: "'Ambi-' means both or around (like ambidextrous). An ambiguous phrase goes in two directions.",
    dialogue: [
      { speaker: "Editor", text: "The conclusion in your draft seems slightly ambiguous." },
      { speaker: "Writer", text: "I will rewrite that paragraph to state our core findings explicitly." }
    ],
    practiceQuestion: {
      prompt: "Why is it important to avoid ambiguous wording in business contracts?",
      hint: "Use 'Ambiguous language can lead to...'",
      sampleAnswer: "Ambiguous language can lead to legal disputes and misunderstandings between partners."
    },
    multipleChoiceQuestion: {
      question: "If instructions are 'ambiguous', what is the problem?",
      options: ["They can be understood in multiple conflicting ways", "They are too long to read", "They contain spelling errors", "They are written in Latin"],
      correctIndex: 0,
      explanation: "Ambiguity means multiple interpretations can arise from unclear phrasing."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "The email was so ________ that none of the managers knew what action to take next.",
      options: ["ambiguous", "comfortable", "diligent", "transparent"],
      correctAnswer: "ambiguous",
      explanation: "When wording is vague or open to multiple meanings, it is 'ambiguous'."
    }
  },
  {
    id: "v-b2-2",
    word: "Comprehensive",
    phonetic: "/ˌkɒm.prɪˈhen.sɪv/",
    partOfSpeech: "adjective",
    level: "B2",
    category: "Education",
    definitionEnglish: "Including or dealing with all or nearly all elements or aspects of something.",
    exampleSentence: "The academy provides a comprehensive curriculum that covers grammar, phonetics, and dialogue.",
    exampleSentences: [
      "The academy provides a comprehensive curriculum that covers grammar, phonetics, and dialogue.",
      "Before the launch, the audit team carried out a comprehensive risk assessment.",
      "She wrote a comprehensive guide for international students moving to London."
    ],
    collocations: ["comprehensive study", "comprehensive guide", "comprehensive analysis", "comprehensive review"],
    synonyms: ["thorough", "exhaustive", "all-inclusive", "extensive"],
    antonyms: ["partial", "incomplete", "selective", "shallow"],
    memoryTip: "Do not confuse 'comprehensive' (all-inclusive) with 'comprehensible' (easy to understand).",
    dialogue: [
      { speaker: "Dean", text: "Does this syllabus prepare candidates for the C1 exam?" },
      { speaker: "Lead Instructor", text: "Yes, it is a comprehensive program covering all four language components." }
    ],
    practiceQuestion: {
      prompt: "What elements would you include in a comprehensive English study plan?",
      hint: "Use 'A comprehensive plan should combine...'",
      sampleAnswer: "A comprehensive plan should combine grammar study, daily speaking, reading passages, and vocabulary drills."
    },
    multipleChoiceQuestion: {
      question: "What is the difference between 'comprehensive' and 'comprehensible'?",
      options: [
        "'Comprehensive' means thorough/complete; 'comprehensible' means understandable",
        "They are exact synonyms with no distinction",
        "'Comprehensive' means short; 'comprehensible' means long",
        "'Comprehensive' refers only to computers"
      ],
      correctIndex: 0,
      explanation: "Comprehensive means complete/all-inclusive. Comprehensible means able to be comprehended."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "The doctor performed a ________ medical examination before clearing the athlete to compete.",
      options: ["comprehensive", "hesitant", "reluctant", "vague"],
      correctAnswer: "comprehensive",
      explanation: "A thorough, all-inclusive medical examination is described as 'comprehensive'."
    }
  },
  {
    id: "v-b2-3",
    word: "Leverage",
    phonetic: "/ˈliː.vər.ɪdʒ/",
    partOfSpeech: "verb / noun",
    level: "B2",
    category: "Business",
    definitionEnglish: "To use something to maximum advantage; strategic advantage or power to influence.",
    exampleSentence: "Modern companies leverage artificial intelligence to personalize customer experiences.",
    exampleSentences: [
      "Modern companies leverage artificial intelligence to personalize customer experiences.",
      "She leveraged her fluency in three languages to secure an international consulting position.",
      "The firm used its market dominance as leverage during contract renegotiations."
    ],
    collocations: ["leverage technology", "leverage strengths", "gain leverage", "financial leverage"],
    synonyms: ["capitalize on", "utilize", "harness", "exploit advantageously"],
    antonyms: ["disregard", "waste", "underutilize"],
    memoryTip: "A lever helps you lift heavy stones with little effort. To leverage = multiply your advantages.",
    dialogue: [
      { speaker: "Consultant", text: "How can our startup compete with well-funded tech giants?" },
      { speaker: "Partner", text: "We must leverage our speed, agile development, and niche customer focus." }
    ],
    practiceQuestion: {
      prompt: "How can you leverage your existing language skills to advance in your career?",
      hint: "Use 'I can leverage my English proficiency to...'",
      sampleAnswer: "I can leverage my English proficiency to collaborate with international clients and lead global projects."
    },
    multipleChoiceQuestion: {
      question: "What does 'to leverage your strengths' mean?",
      options: ["Use your strengths to achieve the greatest possible advantage", "Ignore your strengths and start over", "Hide your strengths from others", "Compromise your principles"],
      correctIndex: 0,
      explanation: "Leveraging strengths means utilizing them strategically to achieve maximum impact."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Non-profit organizations often ________ social media platforms to raise awareness worldwide.",
      options: ["leverage", "postpone", "contradict", "deteriorate"],
      correctAnswer: "leverage",
      explanation: "Using a platform strategically for maximum reach is 'leveraging' it."
    }
  },
  {
    id: "v-b2-4",
    word: "Sustainable",
    phonetic: "/səˈsteɪ.nə.bəl/",
    partOfSpeech: "adjective",
    level: "B2",
    category: "Technology",
    definitionEnglish: "Able to be maintained at a certain rate or level; causing little or no damage to the environment.",
    exampleSentence: "Engineers are designing sustainable data centers powered entirely by solar and wind energy.",
    exampleSentences: [
      "Engineers are designing sustainable data centers powered entirely by solar and wind energy.",
      "A 70-hour work week is not sustainable for long-term health and productivity.",
      "Sustainable agricultural practices help preserve topsoil nutrients for future generations."
    ],
    collocations: ["sustainable development", "sustainable energy", "sustainable growth", "ecologically sustainable"],
    synonyms: ["maintainable", "renewable", "viable", "enduring"],
    antonyms: ["unsustainable", "exhaustible", "destructive"],
    memoryTip: "'Sustain' means to hold up or keep going. Sustainable = able to keep going forever.",
    dialogue: [
      { speaker: "City Planner", text: "How will the new metro line reduce urban emissions?" },
      { speaker: "Architect", text: "By offering clean, electric transit, it creates a sustainable mobility network." }
    ],
    practiceQuestion: {
      prompt: "What daily changes can individuals make toward a more sustainable lifestyle?",
      hint: "Use 'A simple way to adopt a sustainable lifestyle is...'",
      sampleAnswer: "A simple way to adopt a sustainable lifestyle is reducing plastic waste and using public transportation."
    },
    multipleChoiceQuestion: {
      question: "Which of the following describes 'sustainable energy'?",
      options: ["Energy from sources that naturally replenish, like wind or solar", "Energy that burns finite coal only", "Energy that lasts only one day", "Energy that cannot be measured"],
      correctIndex: 0,
      explanation: "Sustainable energy comes from renewable sources that do not deplete natural resources."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "The company committed to using 100% ________ packaging for all its consumer products by 2030.",
      options: ["sustainable", "reluctant", "ambiguous", "impromptu"],
      correctAnswer: "sustainable",
      explanation: "Environmentally friendly, recyclable materials are called 'sustainable packaging'."
    }
  },

  // ================= C1 LEVEL =================
  {
    id: "v-c1-1",
    word: "Ubiquitous",
    phonetic: "/juːˈbɪk.wɪ.təs/",
    partOfSpeech: "adjective",
    level: "C1",
    category: "Technology",
    definitionEnglish: "Present, appearing, or found everywhere at the same time.",
    exampleSentence: "Smartphones and algorithmic recommendations have become ubiquitous in contemporary society.",
    exampleSentences: [
      "Smartphones and algorithmic recommendations have become ubiquitous in contemporary society.",
      "Coffee shops are ubiquitous in urban metropolitan centers across the globe.",
      "The ubiquitous presence of surveillance cameras has sparked widespread privacy debates."
    ],
    collocations: ["ubiquitous presence", "become ubiquitous", "ubiquitous computing", "virtually ubiquitous"],
    synonyms: ["omnipresent", "pervasive", "universal", "everywhere"],
    antonyms: ["rare", "scarce", "infrequent", "isolated"],
    memoryTip: "Originates from Latin 'ubique' meaning 'everywhere'.",
    dialogue: [
      { speaker: "Sociologist", text: "How has digital connectivity reshaped adolescent communication?" },
      { speaker: "Researcher", text: "Because social platforms are ubiquitous, communication is now perpetual and asynchronous." }
    ],
    practiceQuestion: {
      prompt: "Name a modern technology that was rare twenty years ago but is now ubiquitous.",
      hint: "Use 'Twenty years ago, ... was rare, but today it is ubiquitous.'",
      sampleAnswer: "Twenty years ago, high-speed mobile internet was rare, but today it is ubiquitous worldwide."
    },
    multipleChoiceQuestion: {
      question: "Which word is an exact synonym of 'ubiquitous' in formal academic English?",
      options: ["Omnipresent", "Obsolete", "Ephemeral", "Redundant"],
      correctIndex: 0,
      explanation: "'Omnipresent' and 'ubiquitous' both denote existing everywhere simultaneously."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Wireless internet access has become so ________ that travelers expect it in every café and airport.",
      options: ["ubiquitous", "reluctant", "ambiguous", "tentative"],
      correctAnswer: "ubiquitous",
      explanation: "Something that is found everywhere in everyday life is described as 'ubiquitous'."
    }
  },
  {
    id: "v-c1-2",
    word: "Pivotal",
    phonetic: "/ˈpɪv.ə.təl/",
    partOfSpeech: "adjective",
    level: "C1",
    category: "Business",
    definitionEnglish: "Of crucial importance in relation to the development or ultimate success of something.",
    exampleSentence: "The chief negotiator played a pivotal role in finalizing the international trade agreement.",
    exampleSentences: [
      "The chief negotiator played a pivotal role in finalizing the international trade agreement.",
      "The discovery of antibiotics marked a pivotal turning point in medical science history.",
      "Securing venture capital funding was a pivotal milestone for the fledgling startup."
    ],
    collocations: ["pivotal role", "pivotal moment", "pivotal turning point", "pivotal decision"],
    synonyms: ["crucial", "decisive", "vital", "momentous", "fundamental"],
    antonyms: ["trivial", "insignificant", "marginal", "inconsequential"],
    memoryTip: "A pivot is a central point around which everything turns. Pivotal = the central factor that decides everything.",
    dialogue: [
      { speaker: "Journalist", text: "What factor determined the outcome of yesterday's parliamentary election?" },
      { speaker: "Analyst", text: "The televised debate proved pivotal in swaying undecided suburban voters." }
    ],
    practiceQuestion: {
      prompt: "Reflect on a pivotal decision in your academic or professional life.",
      hint: "Use 'A pivotal moment in my career occurred when...'",
      sampleAnswer: "A pivotal moment in my education occurred when I decided to dedicate myself to mastering English."
    },
    multipleChoiceQuestion: {
      question: "If an event is described as 'a pivotal moment', what does that indicate?",
      options: ["It fundamentally altered subsequent outcomes and events", "It was boring and predictable", "It had zero effect on the situation", "It lasted for only two seconds"],
      correctIndex: 0,
      explanation: "A pivotal moment is a decisive turning point that determines future success or direction."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Her mentoring played a ________ role in transforming the department's performance.",
      options: ["pivotal", "tedious", "casual", "vague"],
      correctAnswer: "pivotal",
      explanation: "'Pivotal role' is the standard formal collocation denoting vital importance."
    }
  },
  {
    id: "v-c1-3",
    word: "Articulate",
    phonetic: "/ɑːˈtɪk.jə.lət/ (adj) / -leɪt/ (verb)",
    partOfSpeech: "adjective / verb",
    level: "C1",
    category: "Communication",
    definitionEnglish: "Having the ability to speak fluently, coherently, and persuasively; to express an idea clearly.",
    exampleSentence: "She is an exceptionally articulate speaker who can simplify intricate economic theories with ease.",
    exampleSentences: [
      "She is an exceptionally articulate speaker who can simplify intricate economic theories with ease.",
      "He struggled to articulate his genuine feelings during the high-stakes dispute.",
      "The keynote address was praised for its articulate defense of democratic institutions."
    ],
    collocations: ["highly articulate", "articulate an argument", "articulate speaker", "clearly articulate"],
    synonyms: ["eloquent", "lucid", "expressive", "persuasive", "coherent"],
    antonyms: ["inarticulate", "incoherent", "hesitant", "muffled"],
    memoryTip: "Articulated joints connect smoothly. An articulate speaker connects thoughts and words seamlessly.",
    dialogue: [
      { speaker: "Recruiter", text: "Why did the panel rate candidate A so highly during the case study?" },
      { speaker: "Interviewer", text: "She was articulate, structured in her reasoning, and fielded difficult questions effortlessly." }
    ],
    practiceQuestion: {
      prompt: "What strategies help a speaker become more articulate when presenting complex ideas in English?",
      hint: "Use 'To become more articulate, one should...'",
      sampleAnswer: "To become more articulate, one should organize points with signpost phrases and pause deliberately rather than rushing."
    },
    multipleChoiceQuestion: {
      question: "What does it mean to 'articulate an argument'?",
      options: ["Express the argument clearly and systematically in words", "Argue angrily with someone", "Hide your opinion completely", "Translate word-for-word into code"],
      correctIndex: 0,
      explanation: "To articulate an argument means explaining it with clarity, coherence, and eloquence."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "The spokesperson was able to ________ the company's new environmental strategy with clarity and poise.",
      options: ["articulate", "hesitate", "contradict", "deteriorate"],
      correctAnswer: "articulate",
      explanation: "Expressing a vision or strategy clearly in words is 'articulating' it."
    }
  },
  {
    id: "v-c1-4",
    word: "Pragmatic",
    phonetic: "/præɡˈmæt.ɪk/",
    partOfSpeech: "adjective",
    level: "C1",
    category: "Daily Life",
    definitionEnglish: "Dealing with things sensibly and realistically in a way that is based on practical considerations rather than theoretical ideals.",
    exampleSentence: "Faced with a tight budget, the committee adopted a pragmatic approach to city renovation.",
    exampleSentences: [
      "Faced with a tight budget, the committee adopted a pragmatic approach to city renovation.",
      "Rather than pursuing idealistic fantasies, she chose a pragmatic career path in software engineering.",
      "A pragmatic politician balances ideological aspirations with legislative reality."
    ],
    collocations: ["pragmatic approach", "pragmatic solution", "pragmatic decision", "pragmatic compromise"],
    synonyms: ["practical", "matter-of-fact", "realistic", "utilitarian", "hard-headed"],
    antonyms: ["idealistic", "impractical", "dogmatic", "utopian"],
    memoryTip: "Pragmatic comes from 'pragma' (action / deed). Focus on what actually works in practice.",
    dialogue: [
      { speaker: "Director", text: "Should we rebuild the entire server infrastructure from scratch?" },
      { speaker: "CTO", text: "A more pragmatic solution is upgrading our existing databases incrementally." }
    ],
    practiceQuestion: {
      prompt: "Give an example of a pragmatic decision you made in your daily schedule to save time.",
      hint: "Use 'A pragmatic decision I made was...'",
      sampleAnswer: "A pragmatic decision I made was meal prepping on Sundays so I have more hours to study during weekdays."
    },
    multipleChoiceQuestion: {
      question: "What characterizes a 'pragmatic person'?",
      options: ["They prioritize what works effectively in reality over pure abstract theory", "They never compromise on any rule", "They avoid practical tasks", "They rely solely on superstitious beliefs"],
      correctIndex: 0,
      explanation: "A pragmatic person evaluates actions based on practical utility and realistic outcomes."
    },
    fillInBlankExercise: {
      sentenceWithBlank: "Instead of debating theoretical policies, the mayors sought ________ solutions to reduce city traffic.",
      options: ["pragmatic", "abstract", "utopian", "hesitant"],
      correctAnswer: "pragmatic",
      explanation: "Real-world, practical solutions are described as 'pragmatic'."
    }
  }
];

export const SPEAKING_SCENARIOS: SpeakingScenario[] = [
  {
    id: "sc-1",
    title: "At the Café / Ordering Food",
    level: "A1",
    iconName: "Coffee",
    description: "Practice ordering drinks, asking for prices, and specifying dietary preferences.",
    initialMessage: "Hi there! Welcome to Central Café. What can I get started for you today?",
    suggestedPrompts: [
      "I would like a medium cappuccino, please.",
      "Do you have oat milk or almond milk?",
      "How much is a slice of chocolate cake?"
    ],
    targetVocabulary: ["cappuccino", "takeaway", "receipt", "recommendation"]
  },
  {
    id: "sc-2",
    title: "Airport Check-in & Travel",
    level: "A2",
    iconName: "Plane",
    description: "Navigate flight check-in, seat choices, and luggage queries with airport staff.",
    initialMessage: "Good morning! May I please see your passport and flight booking reference?",
    suggestedPrompts: [
      "Here is my passport. Could I have a window seat, please?",
      "How many kilograms of check-in luggage are allowed?",
      "Which gate does flight BA-240 depart from?"
    ],
    targetVocabulary: ["boarding pass", "window seat", "luggage", "departure gate"]
  },
  {
    id: "sc-3",
    title: "Job Interview Practice",
    level: "B1",
    iconName: "Briefcase",
    description: "Present your qualifications, career strengths, and problem-solving examples.",
    initialMessage: "Thanks for joining us today. To start off, could you briefly introduce yourself and your background?",
    suggestedPrompts: [
      "I have three years of experience in customer management and teamwork.",
      "My biggest strength is adapting quickly to new technologies and deadlines.",
      "I am keen to contribute to your company's innovative culture."
    ],
    targetVocabulary: ["experience", "strength", "collaborate", "leadership"]
  },
  {
    id: "sc-4",
    title: "Resolving a Customer Complaint",
    level: "B2",
    iconName: "Headphones",
    description: "Handle a dissatisfied customer politely, negotiate solutions, and rebuild trust.",
    initialMessage: "I ordered this laptop express two days ago, and it arrived with a cracked screen. I need an immediate solution!",
    suggestedPrompts: [
      "I sincerely apologize for the inconvenience. Let me expedite a replacement immediately.",
      "Could you please share your order number so I can initiate a complimentary return?",
      "We will also issue a credit voucher to make up for the delay."
    ],
    targetVocabulary: ["inconvenience", "expedite", "replacement", "refund policy"]
  },
  {
    id: "sc-5",
    title: "Academic & Tech Debate: AI in Education",
    level: "C1",
    iconName: "BrainCircuit",
    description: "Debate the ethical implications, pedagogical benefits, and risks of generative AI in schools.",
    initialMessage: "Some educators argue that generative AI undermines student critical thinking, while proponents claim it democratizes personalized tutoring. Where do you stand on this dichotomy?",
    suggestedPrompts: [
      "While the risk of cognitive complacency is real, AI functions best as an intellectual scaffold rather than a crutch.",
      "Empirical evidence suggests that tailored feedback accelerates conceptual mastery.",
      "Institutions must fundamentally recalibrate assessment metrics towards synthesis and original inquiry."
    ],
    targetVocabulary: ["dichotomy", "pedagogical", "cognitive", "democratize", "recalibrate"]
  }
];

export const PRONUNCIATION_CHALLENGES: PronunciationChallenge[] = [
  {
    id: "pr-1",
    level: "A1",
    text: "Peter put a purple pen in his pocket.",
    phonetic: "/ˈpiː.tər pʊt ə ˈpɜː.pəl pen ɪn hɪz ˈpɒk.ɪt/",
    difficultSounds: ["/p/ vs /b/"],
    phoneticGuidance: "Focus on releasing a clean puff of air for /p/ (aspiration) to clearly distinguish it from /b/."
  },
  {
    id: "pr-2",
    level: "A2",
    text: "Thirty-three healthy brothers think that this is thrilling.",
    phonetic: "/ˈθɜː.ti θriː ˈhel.θi ˈbrʌð.əz θɪŋk ðæt ðɪs ɪz ˈθrɪl.ɪŋ/",
    difficultSounds: ["/θ/ (think) vs /ð/ (this)"],
    phoneticGuidance: "Place the tip of your tongue gently between your front teeth for both unvoiced /θ/ (think) and voiced /ð/ (this)."
  },
  {
    id: "pr-3",
    level: "B1",
    text: "He specifically asked for comfortable clothes and clear explanations.",
    phonetic: "/hiː spəˈsɪf.ɪ.kli ɑːskt fɔː ˈkʌmf.tə.bəl kləʊðz ænd klɪər ˌek.spləˈneɪ.ʃənz/",
    difficultSounds: ["/sp/ cluster", "comfortable /ˈkʌmftəbəl/", "clothes /kləʊðz/"],
    phoneticGuidance: "Start directly with the /s/ sound without adding a vowel in front, and pronounce 'comfortable' with three syllables."
  },
  {
    id: "pr-4",
    level: "C1",
    text: "Unquestionably, technological ubiquitousness necessitates meticulous pedagogical deliberation.",
    phonetic: "/ʌnˈkwes.tʃə.nə.bli ˌtek.nəˈlɒdʒ.ɪ.kəl juːˈbɪk.wɪ.təs.nəs nɪˈses.ɪ.teɪts məˈtɪk.jʊ.ləs ˌped.əˈɡɒdʒ.ɪ.kəl dɪˌlɪb.əˈreɪ.ʃən/",
    difficultSounds: ["Multi-syllable rhythm", "Primary/Secondary stress"],
    phoneticGuidance: "Pay close attention to syllable stress patterns and fluid linking across complex polysyllabic words."
  }
];

export const WRITING_PROMPTS: WritingPrompt[] = [
  {
    id: "wp-a1",
    level: "A1",
    title: "Introduce Your Favorite Hobby",
    prompt: "Write 3-5 sentences about your favorite hobby. What is it? When do you do it? Why do you like it?",
    suggestedWords: ["hobby", "free time", "relaxing", "every weekend", "enjoy"],
    minWords: 30
  },
  {
    id: "wp-a2",
    level: "A2",
    title: "A Memorable Trip to Remember",
    prompt: "Describe a trip you took in the past. Where did you go, who did you go with, and what was the best moment?",
    suggestedWords: ["visited", "traveled", "wonderful scenery", "local food", "memorable"],
    minWords: 60
  },
  {
    id: "wp-b1",
    level: "B1",
    title: "Formal Email: Requesting Course Information",
    prompt: "Write an email to an admissions office asking for details about an English summer course (dates, fees, accommodation).",
    suggestedWords: ["Dear Admissions Team", "I am writing to inquire", "fees", "accommodation", "look forward to hearing from you"],
    minWords: 100
  },
  {
    id: "wp-b2",
    level: "B2",
    title: "Opinion Essay: Remote Work vs Office Work",
    prompt: "Do the benefits of working from home outweigh the disadvantages of isolation? Discuss both sides and give your reasoned opinion.",
    suggestedWords: ["flexibility", "productivity", "isolation", "on the one hand", "furthermore", "in conclusion"],
    minWords: 160
  },
  {
    id: "wp-c1",
    level: "C1",
    title: "Critical Analysis: The Dual Nature of Artificial Intelligence",
    prompt: "Evaluate how pervasive AI systems influence societal decision-making, ethics, and economic structures. Provide nuanced arguments and synthesis.",
    suggestedWords: ["ubiquitous", "paradigm shift", "implications", "scrutiny", "invariably", "substantiate"],
    minWords: 220
  }
];

export const LEVEL_TEST_QUESTIONS: LevelTestQuestion[] = [
  // A1 Questions (1-4)
  {
    id: 1,
    level: "A1",
    section: "grammar",
    question: "She ________ from Spain. She is from Italy.",
    options: ["aren't", "isn't", "don't", "am not"],
    correctIndex: 1,
    explanationEnglish: "Subject 'She' takes 'is not' (isn't)."
  },
  {
    id: 2,
    level: "A1",
    section: "vocabulary",
    question: "We usually eat breakfast in the ________.",
    options: ["evening", "night", "morning", "afternoon"],
    correctIndex: 2,
    explanationEnglish: "Breakfast is the first meal of the day, eaten in the morning."
  },
  {
    id: 3,
    level: "A1",
    section: "grammar",
    question: "Look! My sister ________ a picture right now.",
    options: ["paints", "is painting", "painted", "paint"],
    correctIndex: 1,
    explanationEnglish: "'Look!' and 'right now' indicate present continuous (is painting)."
  },
  {
    id: 4,
    level: "A1",
    section: "grammar",
    question: "There ________ three books on the table.",
    options: ["is", "are", "be", "has"],
    correctIndex: 1,
    explanationEnglish: "Plural noun 'three books' requires 'There are'."
  },

  // A2 Questions (5-8)
  {
    id: 5,
    level: "A2",
    section: "grammar",
    question: "Yesterday, we ________ our grandparents in Alexandria.",
    options: ["visit", "visiting", "visited", "have visited"],
    correctIndex: 2,
    explanationEnglish: "'Yesterday' marks past simple, so regular verb takes -ed (visited)."
  },
  {
    id: 6,
    level: "A2",
    section: "grammar",
    question: "The plane is ________ than the train.",
    options: ["faster", "more fast", "fastest", "as fast"],
    correctIndex: 0,
    explanationEnglish: "'Fast' is a one-syllable adjective, so comparative is 'faster than'."
  },
  {
    id: 7,
    level: "A2",
    section: "vocabulary",
    question: "Could you tell me the ________ to the nearest subway station?",
    options: ["road", "street", "passage", "way"],
    correctIndex: 3,
    explanationEnglish: "'The way to' is the standard natural phrase when asking for directions."
  },
  {
    id: 8,
    level: "A2",
    section: "grammar",
    question: "You ________ smoke in hospitals. It is strictly forbidden.",
    options: ["don't have to", "mustn't", "might not", "should"],
    correctIndex: 1,
    explanationEnglish: "'Mustn't' expresses strong prohibition and rules."
  },

  // B1 Questions (9-12)
  {
    id: 9,
    level: "B1",
    section: "grammar",
    question: "I have lived in this city ________ six years.",
    options: ["since", "during", "for", "from"],
    correctIndex: 2,
    explanationEnglish: "Use 'for' with a duration of time (six years) in present perfect."
  },
  {
    id: 10,
    level: "B1",
    section: "grammar",
    question: "If I had enough money, I ________ buy a house by the sea.",
    options: ["will", "would", "can", "am going to"],
    correctIndex: 1,
    explanationEnglish: "Second conditional (If + past simple, would + base verb) for hypothetical situations."
  },
  {
    id: 11,
    level: "B1",
    section: "vocabulary",
    question: "She decided to ________ up yoga to reduce stress.",
    options: ["give", "make", "bring", "take"],
    correctIndex: 3,
    explanationEnglish: "Phrasal verb 'take up' means to start a new hobby or activity."
  },
  {
    id: 12,
    level: "B1",
    section: "reading",
    question: "Although it rained heavily, they enjoyed the outdoor festival. What does this sentence mean?",
    options: [
      "They left because of the rain.",
      "They had fun despite the bad weather.",
      "The rain stopped before the festival.",
      "They only like outdoor events when it rains."
    ],
    correctIndex: 1,
    explanationEnglish: "'Although' shows contrast between the heavy rain and their enjoyment."
  },

  // B2 Questions (13-16)
  {
    id: 13,
    level: "B2",
    section: "grammar",
    question: "The new skyscraper ________ designed by a world-renowned architect.",
    options: ["is being", "did", "was", "has"],
    correctIndex: 2,
    explanationEnglish: "Passive voice in past simple: was + past participle (designed)."
  },
  {
    id: 14,
    level: "B2",
    section: "grammar",
    question: "If she had left home ten minutes earlier, she ________ the morning flight.",
    options: ["won't miss", "wouldn't have missed", "didn't miss", "wouldn't miss"],
    correctIndex: 1,
    explanationEnglish: "Third conditional: If + had + V3, would have + V3 for past unreal outcomes."
  },
  {
    id: 15,
    level: "B2",
    section: "vocabulary",
    question: "The contract terms were so ________ that both parties needed legal clarification.",
    options: ["abundant", "accurate", "authentic", "ambiguous"],
    correctIndex: 3,
    explanationEnglish: "'Ambiguous' means unclear or having multiple possible meanings."
  },
  {
    id: 16,
    level: "B2",
    section: "idioms",
    question: "Let's not make a decision right now. Let's ________ on it and talk tomorrow.",
    options: ["dream", "sleep", "rest", "wait"],
    correctIndex: 1,
    explanationEnglish: "Idiom 'sleep on it' means to delay making a decision until the next day to think carefully."
  },

  // C1 Questions (17-20)
  {
    id: 17,
    level: "C1",
    section: "grammar",
    question: "Seldom ________ such an eloquent defense of human rights.",
    options: ["I have heard", "did I hear", "have I heard", "I heard"],
    correctIndex: 2,
    explanationEnglish: "Fronted negative adverbial 'Seldom' triggers auxiliary-subject inversion ('have I heard')."
  },
  {
    id: 18,
    level: "C1",
    section: "grammar",
    question: "It was only when the audit was finalized ________ the discrepancies came to light.",
    options: ["which", "that", "when", "then"],
    correctIndex: 1,
    explanationEnglish: "Cleft sentence structure: 'It was only when... that...'."
  },
  {
    id: 19,
    level: "C1",
    section: "vocabulary",
    question: "The professor delivered a ________ lecture that synthesized centuries of philosophical discourse.",
    options: ["lukewarm", "ludicrous", "lucid", "latent"],
    correctIndex: 2,
    explanationEnglish: "'Lucid' means expressed clearly; easy to understand despite complexity."
  },
  {
    id: 20,
    level: "C1",
    section: "reading",
    question: "Which of the following best exemplifies an inversion used for dramatic rhetorical effect?",
    options: [
      "The curtain fell and immediately the audience clapped.",
      "As soon as the curtain fell, people started to applaud.",
      "No sooner had the curtain fallen than the audience erupted into thunderous applause.",
      "When the show ended, everyone was very happy."
    ],
    correctIndex: 2,
    explanationEnglish: "'No sooner had + subject + past participle... than...' is the standard advanced literary inversion pattern."
  }
];
