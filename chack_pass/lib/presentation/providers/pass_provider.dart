import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../domain/entities/pass_token.dart';
import '../../data/api_client.dart';

// The state of pass generation
abstract class PassState {}

class PassInitial extends PassState {}

class PassLoading extends PassState {}

class PassSuccess extends PassState {
  final PassToken token;
  PassSuccess(this.token);
}

class PassError extends PassState {
  final String message;
  PassError(this.message);
}

class PassNotifier extends Notifier<PassState> {
  @override
  PassState build() {
    return PassInitial();
  }

  void createPass({
    required String guestName,
    required DateTime entryDate,
    required String contact,
  }) async {
    state = PassLoading();

    try {
      final response = await ApiClient().createPass(
        name: guestName,
        phone: contact,
        visitDate: entryDate.toIso8601String(),
      );

      final token = PassToken(
        id: response['qrCode'],
        guestName: response['name'],
        entryDate: DateTime.parse(response['visitDate']),
        contact: response['phone'] ?? '',
      );

      // We no longer use local SQLite PassRepositoryImpl
      // because passes are managed via the API.
      
      state = PassSuccess(token);
    } catch (e) {
      state = PassError(e.toString());
    }
  }

  void reset() {
    state = PassInitial();
  }
}

final passProvider = NotifierProvider<PassNotifier, PassState>(() {
  return PassNotifier();
});
