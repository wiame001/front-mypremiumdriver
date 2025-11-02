declare namespace google {
  namespace maps {
    namespace places {
      class AutocompleteService {
        constructor();
        getPlacePredictions(
          request: any,
          callback: (predictions: any[], status: any) => void
        ): void;
      }

      class PlacesService {
        constructor(attrContainer: HTMLElement);
        getDetails(
          request: any,
          callback: (result: any, status: any) => void
        ): void;
      }
    }
  }
}
