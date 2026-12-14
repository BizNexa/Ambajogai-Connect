interface userData {
  _id: string;
  name: string;
  contact: number;
}

export interface userInterface {
  isOfferLoading: boolean;
  isOfferSubmiting: boolean;
  isOfferDeleting: boolean;
  offerList: [];
  userById: userData | null;
}
