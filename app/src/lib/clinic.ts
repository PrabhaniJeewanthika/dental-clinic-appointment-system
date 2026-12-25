/**
 * The clinic's public details, shown on the patient pages. Opening hours are in hours.ts.
 * These are invented: the repository is public, so real details wait for the dentist's agreement.
 * When they are filled in, set `sample` to false to remove the notice on the page.
 */
export const clinic = {
  sample: true,
  phone: "011 000 0000",
  address: "No. 00, Sample Road, Sample Town",
  /** A Google Maps link, or null to leave out the directions link. */
  mapUrl: null as string | null,
  dentist: "Dr. Sample Name",
};
