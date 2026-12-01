export const BROKER_FEE_OPTIONS = [
  "One Month Rent", "9% Annual Rent", "10% Annual Rent", "11% Annual Rent",
  "12% Annual Rent", "13% Annual Rent", "14% Annual Rent", "15% Annual Rent",
  "Talk to Renter First",
] as const;

export const BROKER_FEE_REQUIRED_MESSAGE = "Please select a broker fee before confirming the match.";

export function isBrokerFeeSelectionMissing(brokerFee: string | undefined | null): boolean {
  return !brokerFee?.trim();
}
