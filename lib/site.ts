/**
 * Central site configuration.
 *
 * The project name is PROVISIONAL — the final brand name has not been
 * decided yet. Everything user-facing (header, footer, page titles,
 * copy) must read the name and tagline from here, so a rename later
 * is a one-file change.
 */
export const site = {
  name: "Pakistan Job Updates",
  tagline: "Find Your Future. Get Hired.",
  description:
    "A job portal for Pakistan: job seekers find verified vacancies, employers post jobs, and every listing is approved by an admin before it goes public.",
  country: "Pakistan",
  currency: "PKR",
} as const;

/**
 * Manual plan-payment receiving numbers — Phase 7.
 *
 * There is no payment gateway: employers send the plan price to one
 * of these numbers, then submit the transaction reference on the
 * upgrade page; an admin verifies it before the plan activates.
 *
 * PLACEHOLDER VALUES — replace the numbers with the real receiving
 * numbers before asking employers to pay. This is the only place
 * they are defined; the upgrade page reads them from here.
 */
export const PAYMENT_METHODS: { label: string; number: string }[] = [
  { label: "Easypaisa", number: "0317-6528688" },
];
