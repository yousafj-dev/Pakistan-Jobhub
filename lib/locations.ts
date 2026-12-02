/**
 * Provinces and example cities from PROJECT-PLAN.md (source PDF).
 * The full location list will be editable by the admin in a later
 * phase; this is the starting set for the Phase 1 skeleton.
 */
export interface Province {
  name: string;
  code: string;
}

export const provinces: Province[] = [
  { name: "Punjab", code: "PB" },
  { name: "Sindh", code: "SD" },
  { name: "Khyber Pakhtunkhwa", code: "KP" },
  { name: "Balochistan", code: "BA" },
  { name: "Islamabad Capital Territory", code: "ICT" },
  { name: "Gilgit-Baltistan", code: "GB" },
  { name: "Azad Jammu & Kashmir", code: "AJK" },
];

export const cities: string[] = [
  "Karachi",
  "Lahore",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Hyderabad",
  "Sialkot",
  "Gujranwala",
  "Sukkur",
  "Abbottabad",
];
