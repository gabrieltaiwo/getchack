import 'package:flutter_test/flutter_test.dart';
import 'package:vis_pass/domain/entities/pass_token.dart';
import 'package:vis_pass/data/repositories/security_repository_impl.dart';

void main() {
  group('SecurityRepositoryImpl (AES-256)', () {
    late SecurityRepositoryImpl securityRepo;

    setUp(() {
      securityRepo = SecurityRepositoryImpl();
    });

    test('PassToken perfectly encrypts and decrypts', () {
      // 1. Create a dummy token
      final token = PassToken(
        id: 'pass-001',
        guestName: 'Jane Doe',
        entryDate: DateTime(2026, 3, 6, 12, 0),
        contact: '+1234567890',
      );

      // 2. Encrypt it
      final encryptedPayload = securityRepo.encryptPass(token);

      // Ensure it's not empty and not the original JSON
      expect(encryptedPayload.isNotEmpty, true);
      expect(encryptedPayload.contains('Jane Doe'), false);

      // 3. Decrypt it
      final decryptedToken = securityRepo.decryptPass(encryptedPayload);

      // 4. Verify perfectly matches
      expect(decryptedToken, isNotNull);
      expect(decryptedToken!.id, 'pass-001');
      expect(decryptedToken.guestName, 'Jane Doe');
      expect(decryptedToken.entryDate, DateTime(2026, 3, 6, 12, 0));
      expect(decryptedToken.contact, '+1234567890');
    });

    test('Tampered payload returns null on decrypt', () {
      // 1. Create a dummy token and encrypt
      final token = PassToken(
        id: 'pass-002',
        guestName: 'John Hacker',
        entryDate: DateTime(2026, 3, 6, 12, 0),
        contact: '+0987654321',
      );
      final encryptedPayload = securityRepo.encryptPass(token);

      // 2. Tamper with string (e.g., replace a char)
      final tamperedPayload = encryptedPayload.replaceFirst(
        encryptedPayload[5],
        'X',
      );

      // 3. Decrypt should fail gracefully (catch block -> null)
      final decryptedToken = securityRepo.decryptPass(tamperedPayload);
      expect(decryptedToken, isNull);
    });
  });
}
