import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:vis_pass/presentation/screens/home_screen.dart';

void main() {
  testWidgets('Role switching widget test', (WidgetTester tester) async {
    // Build our app and trigger a frame. Ensure it's wrapped in ProviderScope for Riverpod
    await tester.pumpWidget(
      const ProviderScope(
        child: MaterialApp(
          home: HomeScreen(),
        ),
      ),
    );

    // Verify that we start in the Resident role.
    expect(find.text('Welcome Resident'), findsOneWidget);
    expect(find.text('Scan Visitor Pass'), findsNothing);

    // Tap the swap role icon.
    await tester.tap(find.byIcon(Icons.swap_horiz));
    await tester.pumpAndSettle();

    // Verify that the UI switched to the Security role.
    expect(find.text('Scan Visitor Pass'), findsOneWidget);
    expect(find.text('Welcome Resident'), findsNothing);
  });
}
