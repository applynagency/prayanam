enum PaymentMethod { cash, wallet, upi, card }

extension PaymentMethodX on PaymentMethod {
  String get apiValue => name.toUpperCase();

  static PaymentMethod fromApi(String value) {
    switch (value.toUpperCase()) {
      case 'WALLET':
        return PaymentMethod.wallet;
      case 'UPI':
        return PaymentMethod.upi;
      case 'CARD':
        return PaymentMethod.card;
      default:
        return PaymentMethod.cash;
    }
  }
}
