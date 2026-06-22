import '../entities/pass_token.dart';

abstract class SecurityRepository {
  /// Encrypts a PassToken into a secure Base64 string payload for the QR code.
  String encryptPass(PassToken token);

  /// Decrypts a secure payload back into a PassToken. Returns null if invalid.
  PassToken? decryptPass(String encryptedPayload);
}
