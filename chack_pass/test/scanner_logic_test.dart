import 'package:flutter_test/flutter_test.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';
import 'package:vis_pass/domain/entities/pass_token.dart';
import 'package:vis_pass/data/repositories/security_repository_impl.dart';
import 'package:vis_pass/data/repositories/scan_repository_impl.dart';
import 'package:vis_pass/data/sources/local_database.dart';

void main() {
  // Setup sqflite for dart testing without a physical device emulator
  setUpAll(() {
    sqfliteFfiInit();
    databaseFactory = databaseFactoryFfi;
  });

  group('Scanner Logic & Anti-Replay', () {
    late SecurityRepositoryImpl securityRepo;
    late ScanRepositoryImpl scanRepo;

    setUp(() async {
      securityRepo = SecurityRepositoryImpl();
      scanRepo = ScanRepositoryImpl();
      // Clear out the test DB to ensure isolation
      final db = await LocalDatabase.instance.database;
      await db.delete('scanned_passes');
    });

    test('Valid Pass is accepted, Replayed Pass is rejected', () async {
      // 1. Resident generates a valid pass
      final token = PassToken(
        id: 'pass-offline-001',
        guestName: 'Offline Jane',
        entryDate: DateTime.now(), // Today
        contact: '111',
      );

      final encryptedHash = securityRepo.encryptPass(token);

      // 2. Guard scans the pass at the gate
      final decryptedData = securityRepo.decryptPass(encryptedHash);
      expect(decryptedData, isNotNull);

      // Validation 1: Has it been used?
      bool isUsed = await scanRepo.checkPassUsed(decryptedData!.id);
      expect(isUsed, false); // Access Granted!

      // 3. System marks it as used locally
      await scanRepo.markPassUsed(decryptedData.id);

      // 4. Five minutes later, someone else tries to use the EXACT SAME QR code
      bool isUsedAgain = await scanRepo.checkPassUsed(decryptedData.id);
      expect(
        isUsedAgain,
        true,
      ); // Access Denied (Replay Attack blocked offline)
    });

    test(
      'Pass with tomorrow\'s date is easily identifiable programmatically',
      () {
        // Testing the date logic (ScannerProvider handles this usually)
        final tomorrowToken = PassToken(
          id: 'pass-tomorrow',
          guestName: 'Time Traveler',
          entryDate: DateTime.now().add(const Duration(days: 1)),
          contact: '999',
        );

        final now = DateTime.now();
        final isToday =
            tomorrowToken.entryDate.year == now.year &&
            tomorrowToken.entryDate.month == now.month &&
            tomorrowToken.entryDate.day == now.day;

        expect(isToday, false); // Access Denied (Wrong Date)
      },
    );
  });
}
