import 'package:aethon_core/aethon_core.dart';
import '../dio_client.dart';

class WalletsRepository {
  WalletsRepository(this._client);

  final DioClient _client;

  Future<WalletModel> getWallet() => _client.get(
        '/wallets',
        parser: (d) => WalletModel.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<WalletModel> addMoney(double amount) => _client.post(
        '/wallets/add-money',
        body: {'amount': amount},
        parser: (d) => WalletModel.fromJson(Map<String, dynamic>.from(d as Map)),
      );
}
