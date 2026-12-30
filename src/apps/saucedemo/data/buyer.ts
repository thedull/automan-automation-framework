/** The details checkout asks for. */
export interface Buyer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/** An invented buyer. Belongs to no real person. */
export const buyer: Buyer = {
  firstName: 'Testy',
  lastName: 'Buyerson',
  postalCode: '00000',
};
