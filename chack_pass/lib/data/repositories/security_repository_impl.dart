import 'package:encrypt/encrypt.dart';
import '../../domain/entities/pass_token.dart';
import '../../domain/repositories/security_repository.dart';

class SecurityRepositoryImpl implements SecurityRepository {
  // A static 32-character key for AES-256 (in a real app, inject this securely)
  static const String _staticKey = 'vispass_super_secret_key_32chars';

  late final Key _key;
  late final IV _iv;
  late final Encrypter _encrypter;

  SecurityRepositoryImpl() {
    _key = Key.fromUtf8(_staticKey);
    // Use a fixed IV for simplicity in scanning, or generate and prepend it.
    // Prepending is safer for production. Here we use a 16-character fixed IV.
    _iv = IV.fromUtf8('vispass_initvect');
    _encrypter = Encrypter(AES(_key, mode: AESMode.cbc));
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
