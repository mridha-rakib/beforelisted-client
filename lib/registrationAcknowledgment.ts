export const REGISTRATION_ACKNOWLEDGMENT_REQUIRED_MESSAGE =
  "Please confirm the renter has signed the registration by checking the acknowledgment box in the Renter Requests tab of your dashboard before matching.";

export const isRegistrationAcknowledgmentMissing = (
  isRegisteredAgent: boolean,
  confirmed?: boolean | null,
) => isRegisteredAgent && confirmed !== true;
