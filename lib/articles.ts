/**
 * Career Tips articles — real editorial content written for Pakistani
 * job seekers. These are platform articles (not user data), so they
 * are published in full from day one.
 */
export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  readingTime: string;
  sections: ArticleSection[];
}

export const articles: Article[] = [
  {
    slug: "how-to-write-a-cv-that-gets-read",
    title: "How to Write a CV That Actually Gets Read",
    excerpt:
      "Recruiters spend only a few seconds on the first scan of a CV. Here is how to structure yours — what to put in, what to leave out, and the mistakes that get Pakistani candidates skipped.",
    readingTime: "6 min read",
    sections: [
      {
        heading: "Why most CVs are skipped in seconds",
        paragraphs: [
          "When a single job ad receives two or three hundred applications — which is normal in Pakistan for bank, teaching and office jobs — nobody reads every CV fully. The first pass is a scan of a few seconds: the recruiter looks at your most recent job or education, checks whether your skills match the ad, and decides whether you go into the shortlist pile or the reject pile.",
          "A good CV is not the longest one. It is the one where the right information is impossible to miss. Everything below is about making that first scan easy.",
        ],
      },
      {
        heading: "The structure that works",
        paragraphs: [
          "Keep your CV to one page if you have under five years of experience, and never more than two pages. Use this order:",
        ],
        bullets: [
          "Your full name, city, mobile number and a professional email address at the top",
          "A two-line summary naming the role you want and your strongest matching experience",
          "Work experience, most recent first (fresh graduates: put education here instead)",
          "Education, most recent first, with board/university and year",
          "Skills — only the ones relevant to the job you are applying for",
          "Any certifications, training or language skills that the ad asks for",
        ],
      },
      {
        heading: "Write experience as results, not duties",
        paragraphs: [
          "“Responsible for handling customers” tells an employer nothing. Compare it with: “Served 60+ customers daily at the service desk and resolved billing complaints the same day.” The second version shows the scale of your work and what you achieved.",
          "For every job, write three to five short bullet points. Start each with an action word — managed, prepared, taught, sold, maintained, processed — and add numbers wherever you honestly can: how many people, how much money, how many files, students, machines or sales. Never invent numbers; interviewers do ask about them.",
        ],
      },
      {
        heading: "Match the job ad, honestly",
        paragraphs: [
          "Read the ad carefully and mirror its language in your skills section. If the ad asks for “MS Excel and data entry”, and you genuinely have those skills, those exact words should appear in your CV. Many companies filter CVs by keyword before a human ever sees them.",
          "Matching does not mean copying requirements you do not meet. Claiming a degree, software or experience you do not have will be caught in the interview or in document verification — and it can get you blacklisted with that employer.",
        ],
      },
      {
        heading: "What to leave out",
        paragraphs: [
          "Private-sector CVs in Pakistan often carry details that do not belong there. Leave out:",
        ],
        bullets: [
          "Your CNIC number — share it only when an employer formally asks during hiring, never on a CV you send around",
          "Your father's name, religion, sect, marital status and date of birth — irrelevant to your ability to do the job",
          "A photograph, unless the ad specifically asks for one",
          "Your complete home address — your city is enough",
          "School results from many years ago once you have a degree and work experience",
          "References and their phone numbers — write “References available on request” instead",
        ],
      },
      {
        heading: "A note for government job applicants",
        paragraphs: [
          "Government departments and testing services (such as NTS, PTS or departmental tests) often use their own application forms and may specifically ask for CNIC, domicile and PRC details. That is different from a CV: follow the ad's instructions exactly for government applications, and only send documents through the channel the ad names — the official website, or the address printed in the newspaper ad.",
        ],
      },
      {
        heading: "File format and sending",
        paragraphs: [
          "Always send your CV as a PDF unless the ad asks for Word. A PDF looks the same on every phone and computer, while a Word file can break its formatting on the employer's screen. Name the file clearly — for example, AhmedRaza-CV.pdf, not “CV final final 2.pdf”.",
          "Before sending, open the PDF on your own phone and read it once, top to bottom, checking for spelling mistakes, an outdated phone number and a working email address. The most common reason good candidates never hear back is embarrassingly simple: the phone number on the CV was wrong.",
        ],
      },
      {
        heading: "Final checklist",
        paragraphs: ["Run through this list before every application:"],
        bullets: [
          "One or two pages, clean layout, readable on a phone screen",
          "Phone number and email double-checked",
          "Skills section matches this specific job ad",
          "Experience written as results with honest numbers",
          "No CNIC, no irrelevant personal details",
          "Sent as a clearly named PDF",
        ],
      },
    ],
  },
  {
    slug: "interview-preparation-guide",
    title: "Interview Preparation: A Complete Guide",
    excerpt:
      "What to prepare before the day, the questions you will almost certainly be asked, how to talk about salary, and the warning signs that an “interview” is actually a scam.",
    readingTime: "7 min read",
    sections: [
      {
        heading: "Before the day: do your homework",
        paragraphs: [
          "An interview starts before you enter the room. Spend an hour preparing and you will already be ahead of most candidates.",
        ],
        bullets: [
          "Re-read the job ad and note the five things the employer cares about most — your answers should connect to them",
          "Learn what the company actually does: its products, branches or services. Check its official website or social media page",
          "Prepare your documents in a folder: printed CV copies, CNIC, degrees and transcripts, experience letters, and passport-size photographs — employers in Pakistan commonly ask for these at interview stage",
          "Plan your route and aim to arrive 20–30 minutes early; traffic in Karachi, Lahore or Rawalpindi is not an excuse an interviewer accepts twice",
          "Keep the interviewer's phone number saved, so you can call if you are genuinely delayed",
        ],
      },
      {
        heading: "The questions you will almost certainly face",
        paragraphs: [
          "Most interviews in Pakistan cover the same ground. Prepare honest, specific answers for these:",
        ],
        bullets: [
          "“Tell me about yourself.” — Two minutes maximum: your education, your relevant experience, and why you are applying for this role. Do not recite your whole life history",
          "“Why do you want this job?” — Connect the role to your skills and plans; never say “I just need any job” even if it is true",
          "“What are your strengths?” — Name two or three that the job needs, each with a short real example",
          "“What is your weakness?” — Name something real but manageable, and what you are doing about it",
          "“Why did you leave your last job?” — Stay professional. Never bad-mouth a previous employer",
          "“Where do you see yourself in five years?” — Show commitment to growing in this field, not plans to leave immediately",
        ],
      },
      {
        heading: "Answering experience questions with STAR",
        paragraphs: [
          "For questions like “Tell me about a difficult situation at work”, use the STAR pattern: Situation (what happened), Task (what you had to do), Action (what you personally did), Result (how it ended). A STAR answer takes under a minute and sounds concrete and believable, because it is a real story instead of a claim.",
          "Prepare three or four STAR stories from your work, studies or even family-business experience if you are a fresh graduate — a time you solved a problem, handled a difficult person, met a deadline, or learned something quickly.",
        ],
      },
      {
        heading: "Talking about salary",
        paragraphs: [
          "Salary questions make many candidates panic and undersell themselves. Prepare before the interview: ask people in similar roles, check comparable job ads, and decide on a realistic range for yourself.",
          "If asked your expected salary, give a range based on that research — for example, “Based on the role and my experience, I am expecting between Rs 60,000 and Rs 70,000.” If asked your current salary, answer truthfully; payslips and experience letters can be checked later, and a lie here can cost you the offer. If the offered salary is lower than you can accept, say so politely and explain your range — negotiating respectfully is normal and expected.",
        ],
      },
      {
        heading: "On the day",
        paragraphs: [],
        bullets: [
          "Dress one level more formally than the daily dress code of the job — clean, pressed clothes and tidy shoes matter more than expensive ones",
          "Greet the panel respectfully, sit when invited, and keep your phone fully silent — not on vibrate",
          "Listen to each question fully before answering; it is fine to take two seconds to think",
          "If you do not know an answer, say so honestly and explain how you would find out — interviewers respect this far more than bluffing",
          "For panel interviews, address the person who asked the question, while glancing at the others",
        ],
      },
      {
        heading: "Questions you should ask them",
        paragraphs: [
          "Asking two or three sensible questions shows serious interest. Good options: “What would my main responsibilities be in the first three months?”, “Who would I report to?”, “What are the working hours and weekly off days?”, and “What are the next steps, and when should I expect to hear from you?” Save detailed salary and leave questions for after an offer, unless the interviewer raises them first.",
        ],
      },
      {
        heading: "After the interview",
        paragraphs: [
          "Send a short thank-you message or email the same day, thanking them for their time and restating your interest in the role. Then wait for the timeline they gave you. If that date passes with no news, one polite follow-up message is acceptable — repeated calls and messages are not, and they do hurt your chances.",
          "If you are rejected, thank them anyway and ask if they will keep your CV for future openings. Many candidates are hired on their second attempt with the same company.",
        ],
      },
      {
        heading: "Warning signs during the process",
        paragraphs: [
          "A genuine employer never charges you money at any stage. If at the interview — or before it — you are asked to pay for “processing”, a “security deposit”, a medical test at a specific paid clinic, training material or a uniform as a condition of getting the job, it is a scam, no matter how official the office looks. Walk away and report the listing. Read our guide on spotting fake job ads for the full checklist.",
        ],
      },
    ],
  },
  {
    slug: "spot-fake-job-ads-and-scams",
    title: "How to Spot Fake Job Ads and Recruitment Scams",
    excerpt:
      "Fake job ads steal money and personal documents from job seekers every day in Pakistan. Learn the golden rule, the most common scam patterns, and how to verify an employer before you apply.",
    readingTime: "7 min read",
    sections: [
      {
        heading: "The golden rule",
        paragraphs: [
          "A real employer never charges you money to hire you. Not for application processing, not for a security deposit, not for a medical test, not for training, not for a uniform, not for “file opening”. The money in a real job flows one way: from the employer to you, as salary. The moment anyone asks you to pay anything — cash, bank transfer, JazzCash or Easypaisa — before or during hiring, it is a scam. No exceptions.",
          "Scammers know job seekers are hopeful and sometimes desperate, and they exploit exactly that. This guide will help you recognise the patterns before you lose money or documents.",
        ],
      },
      {
        heading: "The most common scam patterns",
        paragraphs: [],
        bullets: [
          "The advance fee: you are “selected” within hours, then asked to deposit a few thousand rupees as a processing or security fee to “confirm” your job. Once paid, the number goes silent",
          "The fake appointment letter: a professional-looking letter — sometimes copying a real company's logo — arrives by WhatsApp or email, followed by a payment demand. Real companies do not issue appointment letters to people they never interviewed",
          "WhatsApp-only “HR”: the entire hiring happens over WhatsApp chat from a personal number, with no office address, no landline and no official email. Questions about the office are dodged",
          "Paid medical or training: you must get a medical test from one specific clinic, or buy a “training kit”, as a condition of joining. Legitimate employers who require medicals arrange and pay for them",
          "Overseas job agents: promises of visas and jobs in the Gulf or Malaysia in exchange for large advance payments. Genuine overseas employment promoters are licensed by the Bureau of Emigration & Overseas Employment — always verify the licence number on the Bureau's official website before paying anyone anything",
          "Fake government jobs: ads copied from real newspaper announcements, with logos of ministries or forces, directing you to send fees or documents to a personal number or an unofficial website",
          "Document harvesting: the “employer” collects your CNIC copy, photos, bank account details and family information before any interview. These are used for identity fraud and fake accounts",
        ],
      },
      {
        heading: "Warning signs checklist",
        paragraphs: ["Be very careful when you see several of these together:"],
        bullets: [
          "Salary far above the market rate for the role, with no experience required",
          "You are “selected” without an interview, or after a two-minute chat",
          "Contact only through a personal mobile number or a free email address (Gmail/Yahoo) for a supposedly large company",
          "Pressure to pay or apply “today only” — real hiring does not work like that",
          "No verifiable office address, or an address that turns out to be a shop or empty plot",
          "The ad is a screenshot or photo of text instead of a proper posting, often forwarded in WhatsApp groups",
          "They ask for your bank details, PIN, or copies of documents before any offer",
          "Spelling mistakes and wrong logos in an ad claiming to be from a major company or government department",
        ],
      },
      {
        heading: "How to verify before you apply",
        paragraphs: [],
        bullets: [
          "Find the job on the company's own official website or verified social media page — if it is not there, ask the company through its published contact number",
          "Call the company on the phone number from its official website (not the number in the ad) and confirm the vacancy exists",
          "For private companies, check registration with the SECP (Securities and Exchange Commission of Pakistan) — a registered company has a verifiable record",
          "For government jobs, trust only the original newspaper ad or the department's official website, and apply only through the channel named there",
          "Search the phone number and company name online along with the word “scam” or “fraud” — victims often post warnings",
          "Never pay, and never send CNIC or bank documents, until you have verified the employer and received a genuine offer through a verifiable channel",
        ],
      },
      {
        heading: "What this platform does to protect you",
        paragraphs: [
          "Every employer on this platform is verified by an admin before their first job can be published, and every single job listing is reviewed and approved by an admin before it goes public. Employers are strictly prohibited from charging candidates any fee, and listings that ask for money are removed. Every job page carries a report link — if a listing looks suspicious, report it and our team will review it.",
          "These checks reduce risk a great deal, but no platform can guarantee every employer is genuine. Stay alert, apply the golden rule, and never pay anyone.",
        ],
      },
      {
        heading: "If you have already paid or shared documents",
        paragraphs: [
          "Act quickly. Contact your bank or mobile wallet provider immediately and ask them to block or reverse the transfer. Save everything — screenshots, numbers, receipts, chat history. Report the matter to the FIA's National Response Centre for Cyber Crime (NR3C) through its official helpline or website, and file a report at your local police station for larger amounts. If you shared your CNIC copy, stay alert for accounts or SIMs you do not recognise, and report misuse to NADRA and the PTA.",
          "Do not feel ashamed — these scams are run by professionals and catch educated people every day. Reporting helps protect the next person.",
        ],
      },
    ],
  },
];

export function getArticle(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}
