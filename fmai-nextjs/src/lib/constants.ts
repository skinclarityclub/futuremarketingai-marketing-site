/**
 * Shared constants — SSoT for numbers used across multiple pages.
 *
 * WHY: prevents drift when home/pricing/apply all reference the same capacity
 * numbers. The site never shows how many spots are taken or free (Daley 23 Dec 2026).
 */

export const FOUNDING_SPOTS_TOTAL = 3

// ISO 8601 date string.
//
// FOUNDING_COHORT_START is fixed by the partnership program. Once it is in the
// past, FoundingCounter stops rendering the line rather than advertising a
// start date that has been and gone; set the next cohort's date to bring it back.
export const FOUNDING_COHORT_START = '2026-06-01'
