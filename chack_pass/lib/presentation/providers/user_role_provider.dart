import 'package:flutter_riverpod/flutter_riverpod.dart';

enum UserRole { resident, security }

class UserRoleNotifier extends Notifier<UserRole> {
  @override
  UserRole build() {
    return UserRole.resident; // Default role
  }

  void setRole(UserRole role) {
    state = role;
  }
  
  void toggleRole() {
    state = state == UserRole.resident ? UserRole.security : UserRole.resident;
  }
}

final userRoleProvider = NotifierProvider<UserRoleNotifier, UserRole>(() {
  return UserRoleNotifier();
});
