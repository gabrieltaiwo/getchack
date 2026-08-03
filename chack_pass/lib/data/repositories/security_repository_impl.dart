import 'package:encrypt/encrypt.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../../domain/entities/pass_token.dart';
import '../../domain/repositories/security_repository.dart';

class SecurityRepositoryImpl implements SecurityRepository {
  static const String _devKey = 'vispass_super_secret_key_32chars';
  static const String _devIv = 'vispass_initvect';

  static String? activeKey;
  static String? activeIv;

  static Future<void> loadKeys() async {
    try {
      const storage = FlutterSecureStorage();
      activeKey = await storage.read(key: 'pass_crypto_key');
      activeIv = await storage.read(key: 'pass_crypto_iv');
    } catch (e) {
      // Keys not set or error reading storage
    }
  }

  Key get _key {
    final keyStr = activeKey ?? _devKey;
    return Key.fromUtf8(keyStr);
  }

  IV get _iv {
    final ivStr = activeIv ?? _devIv;
    return IV.fromUtf8(ivStr);
  }

  Encrypter get _encrypter {
    return Encrypter(AES(_key, mode: AESMode.cbc));
  }

  @override
  String encryptPass(PassToken token) {
    final payloadJson = token.toJson();
    final encrypted = _encrypter.encrypt(payloadJson, iv: _iv);
    return encrypted.base64;
  }

  @override
  PassToken? decryptPass(String encryptedPayload) {
    try {
      final decryptedJson = _encrypter.decrypt64(encryptedPayload, iv: _iv);
      return PassToken.fromJson(decryptedJson);
    } catch (e) {
      // If decryption fails (wrong key, tampered payload), return null
      return null;
    }
  }
}
