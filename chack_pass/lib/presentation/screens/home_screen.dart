import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../providers/user_role_provider.dart';
import 'resident_shell.dart';
import 'security_shell.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final userRole = ref.watch(userRoleProvider);
    final isResident = userRole == UserRole.resident;

    // The HomeScreen now acts strictly as a top-level router.
    // It delegates all UI and bottom navigation to the respective shells.
    if (isResident) {
      return const ResidentShell();
    } else {
      return const SecurityShell();
    }
  }
}
