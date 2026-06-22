import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../domain/entities/pass_token.dart';
import '../../data/repositories/security_repository_impl.dart';
import '../../data/repositories/scan_repository_impl.dart';
import '../../data/repositories/pass_repository_impl.dart';

abstract class ScannerState {}

class ScannerIdle extends ScannerState {}

class ScannerProcessing extends ScannerState {}

class ScannerSuccess extends ScannerState {
  final PassToken token;
  ScannerSuccess(this.token);
}

class ScannerError extends ScannerState {
  final String message;
  ScannerError(this.message);
}

class ScannerNotifier extends Notifier<ScannerState> {
  final _securityRepo = SecurityRepositoryImpl();
  final _scanRepo = ScanRepositoryImpl();

  // Prevent duplicate concurrent scans
  bool _isProcessing = false;

  @override
  ScannerState build() {
    return ScannerIdle();
  }

  Future<void> processScan(String? rawPayload) async {
    if (_isProcessing || rawPayload == null || rawPayload.isEmpty) return;

    _isProcessing = true;
    state = ScannerProcessing();

    try {
      // 1. Decrypt
      final token = _securityRepo.decryptPass(rawPayload);
      if (token == null) {
        state = ScannerError('Invalid or Tampered Pass.');
        _resetAfterDelay();
        return;
      }

      // 2. Date Validation (Must be today)
      final now = DateTime.now();
      final isToday =
          token.entryDate.year == now.year &&
          token.entryDate.month == now.month &&
          token.entryDate.day == now.day;

      if (!isToday) {
        state = ScannerError('Pass is not valid for today.');
        _resetAfterDelay();
        return;
      }

      // 3. Anti-Replay Validation (Offline SQLite limit)
      final used = await _scanRepo.checkPassUsed(token.id);
      if (used) {
        state = ScannerError('Pass has already been used!');
        _resetAfterDelay();
        return;
      }

      // 4. Mark Used & Grant Access
      await _scanRepo.markPassUsed(token.id);
      state = ScannerSuccess(token);

      // Auto-reset back to scanning after a few seconds
      _resetAfterDelay(seconds: 4);
    } catch (e) {
      state = ScannerError('Unexpected error reading pass.');
      _resetAfterDelay();
    }
  }

  Future<void> processManualPin(String pin) async {
    if (_isProcessing || pin.isEmpty) return;

    _isProcessing = true;
    state = ScannerProcessing();

    try {
      final passRepo = PassRepositoryImpl();
      final token = await passRepo.getPassById(pin);

      if (token == null) {
        state = ScannerError('Invalid Pass ID.');
        _resetAfterDelay();
        return;
      }

      // 2. Date Validation (Must be today)
      final now = DateTime.now();
      final isToday =
          token.entryDate.year == now.year &&
          token.entryDate.month == now.month &&
          token.entryDate.day == now.day;

      if (!isToday) {
        state = ScannerError('Pass is not valid for today.');
        _resetAfterDelay();
        return;
      }

      // 3. Anti-Replay Validation (Offline SQLite limit)
      final used = await _scanRepo.checkPassUsed(token.id);
      if (used) {
        state = ScannerError('Pass has already been used!');
        _resetAfterDelay();
        return;
      }

      // 4. Mark Used & Grant Access
      await _scanRepo.markPassUsed(token.id);
      state = ScannerSuccess(token);

      // Auto-reset back to scanning after a few seconds
      _resetAfterDelay(seconds: 4);
    } catch (e) {
      state = ScannerError('Unexpected error reading manual pass.');
      _resetAfterDelay();
    }
  }

  void _resetAfterDelay({int seconds = 3}) {
    Future.delayed(Duration(seconds: seconds), () {
      state = ScannerIdle();
      _isProcessing = false;
    });
  }
}

final scannerProvider = NotifierProvider<ScannerNotifier, ScannerState>(() {
  return ScannerNotifier();
});
