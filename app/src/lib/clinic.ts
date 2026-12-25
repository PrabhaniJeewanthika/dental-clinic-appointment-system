/**
 * The clinic's public details, shown on the patient pages. Opening hours are in hours.ts.
 * These are invented: the repository is public, so real details wait for the dentist's agreement.
 * The 010 area code and Colombo 16 do not exist, so nobody real can be called or visited by mistake.
 * When they are filled in, set `sample` to false to remove the notice on the page.
 */
export const clinic = {
  sample: true,
  phone: "010 234 5678",
  address: "No. 24, Araliya Mawatha, Colombo 16",
  /** A Google Maps link, or null to leave out the directions link. */
  mapUrl: null as string | null,
  dentist: "Dr. Kavindu Samaranath",
};
